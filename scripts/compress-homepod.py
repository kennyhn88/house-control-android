#!/usr/bin/env python3
"""Shrink the user-supplied HomePod mini GLB for the floor-plan scene.

The source model (15 MB) contains the whole HomePod twice, an emissive
backdrop plane, and a fabric shell modelled strand by strand (~106k
triangles). This keeps one copy, drops the plane, voxel-clusters the
fabric shell down to a few thousand triangles (indistinguishable at
floor-plan size), resizes the top texture to 256px WebP, and rescales
the result to real size: 9.8 cm diameter, 8.4 cm high, base at y=0.

Usage: compress-homepod.py <source.glb> <output.glb>
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image

VOXEL = 0.05  # in source units (body radius = 1); ~2.5 mm at real size


def read_glb(path):
    data = open(path, 'rb').read()
    assert data[:4] == b'glTF'
    ln = struct.unpack('<I', data[12:16])[0]
    gltf = json.loads(data[20:20 + ln])
    off = 20 + ln
    bln = struct.unpack('<I', data[off:off + 4])[0]
    return gltf, data[off + 8:off + 8 + bln]


def accessor(gltf, blob, index):
    a = gltf['accessors'][index]
    bv = gltf['bufferViews'][a['bufferView']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    dt = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(blob, dtype=dt, count=a['count'] * n,
                         offset=start).reshape(-1, n).copy()


def cluster(pos, normal, uv, idx, voxel):
    key = np.round(pos / voxel).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True)
    count = inv.max() + 1

    def averaged(values):
        out = np.zeros((count, values.shape[1]), dtype=np.float64)
        np.add.at(out, inv, values)
        out /= np.bincount(inv)[:, None]
        return out

    tri = inv[idx.reshape(-1, 3)]
    keep = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])
    tri = np.unique(np.sort(tri[keep], axis=1), axis=0)
    # Drop vertices no triangle uses any more.
    used, remap = np.unique(tri, return_inverse=True)
    pos, normal, uv = averaged(pos)[used], averaged(normal)[used], averaged(uv)[used]
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
    return pos, normal, uv, remap.reshape(-1, 3)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    gltf, blob = read_glb(src)
    prims = []
    for prim in gltf['meshes'][0]['primitives']:
        pos = accessor(gltf, blob, prim['attributes']['POSITION']).astype(np.float64)
        normal = accessor(gltf, blob, prim['attributes']['NORMAL']).astype(np.float64)
        uv = accessor(gltf, blob, prim['attributes']['TEXCOORD_0']).astype(np.float64)
        idx = accessor(gltf, blob, prim['indices']).ravel().astype(np.int64)
        if len(idx) // 3 > 20000:  # the fabric shell
            pos, normal, uv, idx = cluster(pos, normal, uv, idx, VOXEL)
            idx = idx.ravel()
        prims.append((pos, normal, uv, idx, prim.get('material')))

    # Rescale to real size, centred on x/z, base at y=0.
    allpos = np.vstack([p[0] for p in prims])
    lo, hi = allpos.min(axis=0), allpos.max(axis=0)
    scale = np.array([0.098 / (hi[0] - lo[0]), 0.084 / (hi[1] - lo[1]),
                      0.098 / (hi[2] - lo[2])])
    centre = (lo + hi) / 2

    # Top texture -> 256px WebP.
    image = gltf['images'][0]
    bv = gltf['bufferViews'][image['bufferView']]
    start = bv.get('byteOffset', 0)
    tex = Image.open(io.BytesIO(blob[start:start + bv['byteLength']])).convert('RGB')
    tex.thumbnail((256, 256))
    buf = io.BytesIO()
    tex.save(buf, 'WEBP', quality=82)
    webp = buf.getvalue()

    out_blob = bytearray()
    buffer_views, accessors, out_prims = [], [], []

    def add_view(data, target=None):
        while len(out_blob) % 4:
            out_blob.append(0)
        view = {'buffer': 0, 'byteOffset': len(out_blob), 'byteLength': len(data)}
        if target:
            view['target'] = target
        buffer_views.append(view)
        out_blob.extend(data)
        return len(buffer_views) - 1

    def add_accessor(data, comp, typ, target, minmax=False):
        view = add_view(data.tobytes(), target)
        acc = {'bufferView': view, 'componentType': comp,
               'count': len(data), 'type': typ}
        if minmax:
            acc['min'] = data.min(axis=0).tolist()
            acc['max'] = data.max(axis=0).tolist()
        accessors.append(acc)
        return len(accessors) - 1

    for pos, normal, uv, idx, material in prims:
        pos = ((pos - centre) * scale)
        pos[:, 1] += 0.042
        attrs = {
            'POSITION': add_accessor(pos.astype(np.float32), 5126, 'VEC3', 34962, True),
            'NORMAL': add_accessor(normal.astype(np.float32), 5126, 'VEC3', 34962),
            'TEXCOORD_0': add_accessor(uv.astype(np.float32), 5126, 'VEC2', 34962),
        }
        indices = add_accessor(idx.astype(np.uint16).reshape(-1, 1), 5123, 'SCALAR', 34963)
        out_prims.append({'attributes': attrs, 'indices': indices, 'material': material})

    tex_view = add_view(webp)
    materials = [gltf['materials'][i] for i in range(4)]
    doc = {
        'asset': {'version': '2.0', 'generator': 'house-control compress-homepod.py',
                  'copyright': 'HomePod mini model supplied by the user; original '
                               'author and license unknown. Simplified for local use.'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0, 'name': 'HomePod mini'}],
        'meshes': [{'name': 'HomePod mini', 'primitives': out_prims}],
        'materials': materials,
        'textures': [{'source': 0}],
        'images': [{'bufferView': tex_view, 'mimeType': 'image/webp', 'name': 'top'}],
        'accessors': accessors,
        'bufferViews': buffer_views,
        'buffers': [{'byteLength': len(out_blob)}],
    }
    js = json.dumps(doc).encode()
    js += b' ' * (-len(js) % 4)
    blob_bytes = bytes(out_blob) + b'\0' * (-len(out_blob) % 4)
    with open(dst, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob_bytes)))
        f.write(struct.pack('<II', len(js), 0x4E4F534A))
        f.write(js)
        f.write(struct.pack('<II', len(blob_bytes), 0x004E4942))
        f.write(blob_bytes)
    tris = sum(len(p[3]) // 3 for p in prims)
    print(dst, 12 + 8 + len(js) + 8 + len(blob_bytes), 'bytes', tris, 'tris',
          sum(len(p[0]) for p in prims), 'verts, texture', len(webp), 'bytes')


if __name__ == '__main__':
    main()
