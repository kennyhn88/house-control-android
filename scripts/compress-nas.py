#!/usr/bin/env python3
"""Shrink the user-supplied NAS GLB for the floor-plan scene.

Source: "NAS Storage Device" by karakocyunus (Sketchfab), CC-BY-4.0,
https://sketchfab.com/3d-models/nas-storage-device-ade9536b36bf405e9fb91494d5dc506a
The source is 6.7 MB / ~207k triangles with no textures (flat materials).
This bakes every node transform, merges primitives by material, voxel-
clusters the dense parts down to a few thousand triangles (indistinguishable
at floor-plan size), drops the unused UVs, and rescales to a Synology
4-bay footprint: 16.6 cm wide, 16.6 cm high, 22.3 cm deep, base at y=0,
front (drive bays / LEDs) facing +z.

Usage: compress-nas.py <source.glb> <output.glb>
"""
import json
import struct
import sys

import numpy as np

TARGET = np.array([0.166, 0.166, 0.223])  # width, height, depth in metres
# Voxel size per material in source units (body is ~3.6 wide). The small
# emissive LED / logo materials get a finer voxel so they survive.
VOXEL = {6: 0.02, 8: 0.02}
DEFAULT_VOXEL = 0.065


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
    stride = bv.get('byteStride')
    if stride and stride != np.dtype(dt).itemsize * n:
        raw = np.frombuffer(blob, dtype=np.uint8, count=a['count'] * stride,
                            offset=start).reshape(-1, stride)
        return raw[:, :np.dtype(dt).itemsize * n].copy().view(dt).reshape(-1, n)
    return np.frombuffer(blob, dtype=dt, count=a['count'] * n,
                         offset=start).reshape(-1, n).copy()


def node_matrix(node):
    if 'matrix' in node:
        return np.array(node['matrix'], dtype=np.float64).reshape(4, 4).T
    t = node.get('translation', [0, 0, 0])
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    s = node.get('scale', [1, 1, 1])
    rot = np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])
    m = np.eye(4)
    m[:3, :3] = rot @ np.diag(s)
    m[:3, 3] = t
    return m


def collect(gltf, blob):
    """All primitives in world space, grouped by material."""
    by_material = {}

    def walk(index, parent):
        node = gltf['nodes'][index]
        m = parent @ node_matrix(node)
        if 'mesh' in node:
            normal_m = np.linalg.inv(m[:3, :3]).T
            for prim in gltf['meshes'][node['mesh']]['primitives']:
                pos = accessor(gltf, blob, prim['attributes']['POSITION']).astype(np.float64)
                normal = accessor(gltf, blob, prim['attributes']['NORMAL']).astype(np.float64)
                idx = accessor(gltf, blob, prim['indices']).ravel().astype(np.int64)
                pos = (m[:3, :3] @ pos.T).T + m[:3, 3]
                normal = (normal_m @ normal.T).T
                normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
                by_material.setdefault(prim.get('material'), []).append((pos, normal, idx))

        for child in node.get('children', []):
            walk(child, m)

    for root in gltf['scenes'][gltf.get('scene', 0)]['nodes']:
        walk(root, np.eye(4))

    merged = {}
    for material, parts in by_material.items():
        pos, normal, idx, offset = [], [], [], 0
        for p, n, i in parts:
            pos.append(p)
            normal.append(n)
            idx.append(i + offset)
            offset += len(p)
        merged[material] = (np.vstack(pos), np.vstack(normal), np.concatenate(idx))
    return merged


def cluster(pos, normal, idx, voxel):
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
    used, remap = np.unique(tri, return_inverse=True)
    pos, normal = averaged(pos)[used], averaged(normal)[used]
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
    return pos, normal, remap.reshape(-1, 3).ravel()


def main():
    src, dst = sys.argv[1], sys.argv[2]
    gltf, blob = read_glb(src)
    merged = collect(gltf, blob)

    allpos = np.vstack([p[0] for p in merged.values()])
    lo, hi = allpos.min(axis=0), allpos.max(axis=0)
    scale = TARGET / (hi - lo)
    centre = (lo + hi) / 2

    prims = []
    for material in sorted(merged, key=lambda m: (m is None, m)):
        pos, normal, idx = merged[material]
        if len(idx) // 3 > 1500:
            pos, normal, idx = cluster(pos, normal, idx,
                                       VOXEL.get(material, DEFAULT_VOXEL))
        pos = (pos - centre) * scale
        pos[:, 1] += TARGET[1] / 2
        normal = normal / scale
        normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
        prims.append((pos, normal, idx, material))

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

    for pos, normal, idx, material in prims:
        attrs = {
            'POSITION': add_accessor(pos.astype(np.float32), 5126, 'VEC3', 34962, True),
            'NORMAL': add_accessor(normal.astype(np.float32), 5126, 'VEC3', 34962),
        }
        if len(pos) > 65535:
            indices = add_accessor(idx.astype(np.uint32).reshape(-1, 1), 5125, 'SCALAR', 34963)
        else:
            indices = add_accessor(idx.astype(np.uint16).reshape(-1, 1), 5123, 'SCALAR', 34963)
        out_prims.append({'attributes': attrs, 'indices': indices, 'material': material})

    # The source plastics are near-pure black (0.004 linear) and read as a
    # silhouette in the floor-plan lighting; lift them a touch.
    import copy
    materials = copy.deepcopy(gltf['materials'])
    for m in materials:
        pbr = m.get('pbrMetallicRoughness', {})
        col = pbr.get('baseColorFactor')
        if col and max(col[:3]) < 0.02 and not m.get('emissiveFactor'):
            pbr['baseColorFactor'] = [0.028, 0.03, 0.034, col[3] if len(col) > 3 else 1.0]

    doc = {
        'asset': {'version': '2.0', 'generator': 'house-control compress-nas.py',
                  'copyright': 'NAS Storage Device by karakocyunus, CC-BY-4.0 '
                               '(https://sketchfab.com/3d-models/'
                               'nas-storage-device-ade9536b36bf405e9fb91494d5dc506a). '
                               'Simplified and rescaled.'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0, 'name': 'NAS'}],
        'meshes': [{'name': 'NAS', 'primitives': out_prims}],
        'materials': materials,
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
    tris = sum(len(p[2]) // 3 for p in prims)
    print(dst, 12 + 8 + len(js) + 8 + len(blob_bytes), 'bytes', tris, 'tris',
          sum(len(p[0]) for p in prims), 'verts')


if __name__ == '__main__':
    main()
