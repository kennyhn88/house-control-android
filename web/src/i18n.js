// zh-CN localization for the web UI (panel, editor, island, agent console).
//
// The app has no string table: every view builds its DOM from English literals,
// and the editor / island / agent console are dynamically imported from main.js.
// So instead of threading a t() call through thousands of literals, this module
// installs a DOM translator once at startup (main.js, before any view boots):
// it walks the existing text nodes and attributes, then a MutationObserver
// translates everything the views add or change afterwards. One install covers
// every mode, because they all share this document.
//
// Activation: navigator.language starting with "zh", or ?lang=zh in the URL
// (?lang=<other> forces English). When inactive nothing is observed or changed.
//
// What is translated: trimmed exact dictionary matches (surrounding whitespace
// preserved), " · "-joined segments translated part by part (tile subtitles,
// status lines), and regex patterns for template-built strings (counts,
// temperatures, toasts). Attributes: placeholder / title / aria-label / alt,
// plus label (the <optgroup> headings in the device pickers).
//
// What is never touched: <script>/<style>/<code> subtrees, contenteditable
// regions, and input values (user-entered names stay as typed). Room/device
// names from a plan are only translated when they exactly match a demo/default
// name in the dictionary (Living, Kitchen, Cozy, Ceiling, …); a name the user
// made up passes through unchanged. Brand names stay English: Smart Life,
// Home Assistant, Philips Hue, Apple Home, Tuya, HomeKit, Matter, …

const DICT = {
  /* title, menus, fatal screen (main.js, index.html) */
  'House Control': '智能家居控制',
  'Quit House Control': '退出智能家居控制',
  'Demo': '演示',
  'Apartment': '公寓',
  'House on two floors': '两层住宅',
  'My home': '我的家',
  'Edit home…': '编辑户型…',
  'AI access…': 'AI 访问…',
  'AI access': 'AI 访问',
  'Load floor plan…': '加载户型图…',
  'Reveal plan file': '显示户型文件',
  'Open at login': '登录时打开',
  'Open at login — allow in Settings…': '登录时打开 — 需在设置中允许…',
  'Settings…': '设置…',
  'Could not open this home': '无法打开此户型',
  '3D view failed to start': '3D 视图启动失败',
  'Editor failed to start': '编辑器启动失败',
  'AI Access failed to start': 'AI 访问启动失败',
  'The floor plan could not be loaded. Fix the file and reload, or pick another plan from the menu bar icon.':
    '户型图加载失败。请修复文件后重新加载，或从菜单栏图标选择其他户型。',
  'Only available inside the app': '仅在应用内可用',
  'Widget': '小组件',

  /* panel + island: modes, fan, swing, states */
  'Cool': '制冷',
  'Heat': '制热',
  'Dry': '除湿',
  'Fan': '送风', // AC mode; also the phone fan-speed label, where 送风 still reads fine
  'Auto': '自动',
  'Low': '低速',
  'Medium': '中速',
  'High': '高速',
  'Turbo': '强劲',
  'Swing': '扫风',
  'Idle': '待机',
  'On': '开启',
  'Off': '关闭',
  'All': '全部',
  'All on': '全部开启',
  'All off': '全部关闭',
  'Everything off': '全部关闭',
  'Whole home': '全屋',
  'No': '0', // "<b>No</b> lights on" is two text nodes; 0 盏灯开着 reads correctly
  'lights on': '盏灯开着',
  'Everything on / off': '全部开启 / 关闭',
  'Toggle everything': '切换全部设备',
  'Settings and floor plans': '设置与户型',
  'An AI assistant has access — click to manage': '已有 AI 助手接入 — 点击管理',
  'Floors': '楼层',
  'Reset view': '重置视角',
  'No devices in this room yet': '这个房间还没有设备',
  'Touch and hold a light for brightness and colour': '长按灯具可调节亮度和颜色',
  'Back': '返回',
  'Power': '电源',
  'Eco Mode': '节能模式',
  'Mode': '模式',
  'Fan speed': '风速',
  'Airflow': '扫风',
  'Sleep': '睡眠',
  'Cooler': '降低温度',
  'Warmer': '升高温度',
  'Dimmer': '调暗',
  'Brighter': '调亮',
  'Colour temperature': '色温',
  'Colour': '颜色',
  'White': '白色',
  'Room': '房间',
  'Scene': '场景',
  'AC': '空调',
  'drag across a light tile to dim it, or tap the lamp in the 3D view to toggle.':
    '在灯具卡片上横向拖动可调光，或点按 3D 视图中的灯具开关。',
  'drag across a light tile to dim it, or click the lamp in the 3D view to toggle.':
    '在灯具卡片上横向拖动可调光，或点击 3D 视图中的灯具开关。',

  /* demo / default plan names: homes, rooms, floors (public/plans/*.json, config.js) */
  'Home': '家',
  'House': '住宅',
  'Studio': '开间',
  'Living': '客厅',
  'Living room': '客厅',
  'Dining': '餐厅',
  'Kitchen': '厨房',
  'Bedroom': '卧室',
  'Bathroom': '浴室',
  'Bath': '浴室',
  'Hall': '玄关',
  'Hallway': '走廊',
  'Office': '书房',
  'Study': '书房',
  'Guest bath': '客卫',
  'Kids room': '儿童房',
  'Landing': '过道',
  'Ground floor': '一楼',
  'First floor': '二楼',
  'Second floor': '三楼',
  'Third floor': '四楼',
  'Fourth floor': '五楼',
  'Fifth floor': '六楼',
  'Basement': '地下室',

  /* demo / default device + scene names */
  'Ceiling': '吸顶灯',
  'Floor lamp': '落地灯',
  'TV backlight': '电视背光',
  'Pendant': '吊灯',
  'Spots': '射灯',
  'Counter light': '操作台灯',
  'Counter': '操作台灯',
  'Bedside left': '左侧床头灯',
  'Bedside right': '右侧床头灯',
  'Bedside': '床头灯',
  'Mirror light': '镜前灯',
  'Desk lamp': '台灯',
  'Shelf glow': '层板氛围灯',
  'Bright': '明亮',
  'Cozy': '温馨',
  'Movie': '电影',
  'Night': '夜晚',
  'Away': '离家',
  'Work': '工作',
  'Chill': '放松',
  'New room': '新房间',
  'New light': '新灯具',
  'New scene': '新场景',

  /* editor: chrome, sidebar, add bar */
  'Rooms': '房间',
  'Lights': '灯具',
  'Air conditioners': '空调',
  /* appliances: washer, HomePod, router, rice cooker, NAS */
  'Devices': '设备',
  'Washer': '洗衣机',
  'Router': '路由器',
  'Rice cooker': '电饭煲',
  'NAS': 'NAS',
  'Type': '类型',
  'Extra entities': '附加实体',
  'Status sensor': '状态传感器',
  'Remaining time': '剩余时间',
  'Mode select': '模式选择',
  'Download rate': '下载速率',
  'Upload rate': '上传速率',
  'Reboot button': '重启按钮',
  'Start button': '开始按钮',
  'Cancel button': '取消按钮',
  'CPU usage': 'CPU 占用',
  'Memory usage': '内存占用',
  'Storage usage': '存储占用',
  'Temperature': '温度',
  'Shutdown button': '关机按钮',
  'Optional Home Assistant entities for status, readings and buttons. Leave unlinked what your integration does not provide.':
    '可选的 Home Assistant 实体，用于状态、读数和按钮。集成里没有的就留空不绑。',
  'Appliances and media players': '家电与媒体播放器',
  'Playing': '播放中',
  'Paused': '已暂停',
  'Running': '运行中',
  'Washing': '洗涤中',
  'Rinsing': '漂洗中',
  'Spinning': '脱水中',
  'Drying': '烘干中',
  'Finished': '已完成',
  'Cooking': '煮饭中',
  'Keeping warm': '保温中',
  'Heating': '加热中',
  'Buffering': '缓冲中',
  'Online': '在线',
  'Offline': '离线',
  'Nothing playing': '未在播放',
  'Previous track': '上一首',
  'Next track': '下一首',
  'Play or pause': '播放/暂停',
  'Quieter': '减小音量',
  'Louder': '增大音量',
  'Status': '状态',
  'Download': '下载',
  'Upload': '上传',
  'CPU': 'CPU',
  'Memory': '内存',
  'Storage': '存储',
  'Reboot': '重启',
  'Shutdown': '关机',
  'Start': '开始',
  'Cancel': '取消',

  'Furniture': '家具',
  'Doors & windows': '门窗',
  'Scenes': '场景',
  'Home name': '家的名称',
  'Save & apply': '保存并应用',
  'Tap to select · drag what is selected · pinch to zoom': '点按选择 · 拖动已选项目 · 双指缩放',
  'Undo': '撤销',
  'Redo': '重做',
  'Undo (⌘Z)': '撤销 (⌘Z)',
  'Redo (⇧⌘Z)': '重做 (⇧⌘Z)',
  'Import…': '导入…',
  'Export…': '导出…',
  'Floor': '楼层',
  'click for its settings': '点击查看其设置',
  'Add a room to start.': '添加一个房间开始。',
  'One big room': '一个大房间',
  'Zoom in': '放大',
  'Zoom in (⌘+ or pinch)': '放大 (⌘+ 或双指缩放)',
  'Zoom out': '缩小',
  'Show the whole floor': '显示整个楼层',
  'Show the whole floor (⌘0)': '显示整个楼层 (⌘0)',
  'Lamp': '灯具',
  'Air conditioner': '空调',
  'Door': '门',
  'Window': '窗户',
  'Stairs': '楼梯',
  'linked to real devices': '已连接真实设备',
  'unsaved changes': '未保存的更改',
  'Unsaved changes': '未保存的更改',
  'Lights on': '灯光开',
  'Lights off': '灯光关',
  'Home settings': '家居设置',
  'Remove this floor': '移除此楼层',
  'Linked to a real device': '已连接真实设备',
  'Remove': '移除',
  'Add a room first': '请先添加房间',
  'Duplicated': '已复制',
  'Too small to split': '太小，无法拆分',
  'Split in two, with a door between': '已拆成两间，中间加了门',
  'Tap again to remove': '再次点按以移除',
  '⌘Z brings it back': '⌘Z 可恢复',
  'Undo brings it back': '撤销可恢复',
  'your other device': '你的另一台设备',
  'Your other device': '你的另一台设备',
  'your iPhone': '你的 iPhone',

  /* editor: inspector — home */
  'Global settings of this plan': '此户型的全局设置',
  'Real devices': '真实设备',
  'Building': '建筑',
  'Wall height, m': '墙高（米）',
  'Inner walls shown, m': '内墙显示高度（米）',
  'Outdoor temperature, °C': '室外温度（°C）',
  'Default camera': '默认视角',
  'Azimuth, °': '方位角（°）',
  'Elevation, °': '俯仰角（°）',
  'Walls facing the camera are cut away, so the azimuth decides which side of the home is open.':
    '朝向相机的墙会被切掉，因此方位角决定户型的哪一侧敞开。',
  'Shortcuts': '快捷键',
  'Scroll · ⌘ scroll or pinch': '滚动 · ⌘ 滚动或双指缩放',
  'Move around · zoom': '平移 · 缩放',
  'Drag the empty plan · Space-drag': '拖动平面图空白处 · 空格拖动',
  'Move around': '平移',
  'Duplicate · turn 90° · turn 15°': '复制 · 旋转 90° · 旋转 15°',
  'Arrows · ⇧ arrows': '方向键 · ⇧ 方向键',
  'Nudge 5 cm · 50 cm': '微移 5 厘米 · 50 厘米',
  '⌥ while dragging': '拖动时按住 ⌥',
  'No snapping': '不吸附',
  'Page Up · Page Down': 'Page Up · Page Down',
  'Floor above · below': '上一层 · 下一层',
  'Whole floor · deselect · remove': '整个楼层 · 取消选择 · 移除',
  'How it works': '使用说明',
  'Pick anything on the plan or in the list to edit it. “Save & apply” writes the plan to disk and reloads the menu bar panel. Coordinates are metres: x grows to the right (east), z grows downwards (south).':
    '在平面图或列表中选择任意项目进行编辑。“保存并应用”会将户型写入磁盘并重新加载菜单栏面板。坐标单位为米：x 向右增大（东），z 向下增大（南）。',
  'Tap anything on the plan, or find it under Items, to edit it. “Save” keeps the plan on this iPhone and sends it to your paired computer. Coordinates are metres: x grows to the right (east), z grows downwards (south).':
    '点按平面图上的任意项目，或在“项目”中找到它进行编辑。“保存”会将户型保留在这台 iPhone 上，并发送到配对的电脑。坐标单位为米：x 向右增大（东），z 向下增大（南）。',
  'Tap anything on the plan, or find it under Items, to edit it. “Save” keeps the plan on this phone and sends it to your paired computer. Coordinates are metres: x grows to the right (east), z grows downwards (south).':
    '点按平面图上的任意项目，或在“项目”中找到它进行编辑。“保存”会将户型保留在这台手机上，并发送到配对的电脑。坐标单位为米：x 向右增大（东），z 向下增大（南）。',

  /* editor: inspector — floor */
  'Name': '名称',
  'Ceiling height, m': '层高（米）',
  'Arrange': '排列',
  'Move up': '上移',
  'Move down': '下移',
  'Floor above': '上方加一层',
  'Connections': '连接',
  'Where your real lamps and air conditioners live': '你的真实灯具和空调所在之处',
  'Nothing selected': '未选择任何项目',
  'Tap a room, a lamp or anything else on the plan.': '点按平面图上的房间、灯具或其他项目。',

  /* editor: inspector — room / light / AC / furniture / opening / scene */
  'Flooring': '地面材质',
  'On floor': '所在楼层',
  'Split in two': '拆成两间',
  'Duplicate': '复制',
  'Position & size, m': '位置与尺寸（米）',
  'Width': '宽度',
  'Depth': '深度',
  'Drag the dots on its corners and sides to resize it. Rooms that share an edge get an interior wall there; add a door or an “open” gap to connect them.':
    '拖动角落和边上的圆点调整大小。共用一条边的房间之间会生成内墙；添加门或“开放通道”将它们连通。',
  'Drag the dots on its corners and sides to resize it; edges snap to other rooms (hold ⌥ not to). Rooms that share an edge get an interior wall there; add a door or an “open” gap to connect them.':
    '拖动角落和边上的圆点调整大小；边缘会吸附到其他房间（按住 ⌥ 可取消）。共用一条边的房间之间会生成内墙；添加门或“开放通道”将它们连通。',
  'Light': '灯具',
  'Fixture': '灯具类型',
  'Position, m': '位置（米）',
  'Height (auto if empty)': '高度（留空自动）',
  'Rotation, °': '旋转角度（°）',
  'Strip length, m': '灯带长度（米）',
  'What it can do': '功能',
  'Dimming': '可调光',
  'White temperature': '可调色温',
  'Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.':
    '三项都不选时，适用于接在普通智能插座上的灯：它就是一个简单的开关。',
  'Mounted on wall': '安装墙面',
  'Height': '高度',
  'Min / max °C': '最低 / 最高温度 °C',
  'Dragging the unit on the plan snaps it to the nearest wall of its room.':
    '在平面图上拖动空调时，它会吸附到所在房间最近的墙面。',
  'Up to the floor above': '通往上一层',
  'Decoration only': '仅作装饰',
  'Type': '类型',
  'Width, m': '宽度（米）',
  'Length, m': '长度（米）',
  'Colour (hex, optional)': '颜色（十六进制，可选）',
  'Turn 90°': '旋转 90°',
  'Stairs climb in the direction of the arrow and reach the floor above; the floor above shows them faintly, to line its landing up.':
    '楼梯沿箭头方向向上通往上一层；上一层会淡淡显示它，以便对齐楼梯口。',
  'The short line on the plan marks the front. Rotation 0° faces south (towards the bottom of the plan).':
    '平面图上的短线标记正面。旋转 0° 朝南（朝向平面图底部）。',
  'A gap or a window in a wall': '墙上的通道或窗户',
  'Opening': '开口',
  'Open passage': '开放通道',
  'From X': '起点 X',
  'From Z': '起点 Z',
  'To X': '终点 X',
  'To Z': '终点 Z',
  'Sill, m': '窗台高（米）',
  'Head, m': '窗顶高（米）',
  'Drag it along a wall. To turn it, drag it onto a wall that runs the other way: it snaps to that wall and turns with it. Drag the dots at its ends to make it wider. Windows only show on the far walls; the walls facing the camera are cut away.':
    '沿墙拖动它。要改变方向，把它拖到走向不同的墙上：它会吸附到那面墙并随之转向。拖动两端的圆点可加宽。窗户只显示在远侧墙上；朝向相机的墙会被切掉。',
  'Drag it along a wall. To turn it, drag it onto a wall that runs the other way: it snaps to that wall and turns with it (hold ⌥ not to snap). Drag the dots at its ends to make it wider. Windows only show on the far walls; the walls facing the camera are cut away.':
    '沿墙拖动它。要改变方向，把它拖到走向不同的墙上：它会吸附到那面墙并随之转向（按住 ⌥ 可取消吸附）。拖动两端的圆点可加宽。窗户只显示在远侧墙上；朝向相机的墙会被切掉。',
  'Icon': '图标',
  'On/off button': '开关按钮',
  'A tap turns on the lights set to On; the next tap, while any of them is on, turns them off again.':
    '点按一次开启设为“开启”的灯；只要其中有灯开着，再次点按会将它们关闭。',
  'Tick it for a room button: one tap on, the next tap off.': '勾选后成为房间开关按钮：点按一次开，再点按一次关。',
  'All lights (default)': '全部灯具（默认）',
  'all lights': '全部灯具',
  'Brightness, temperature and colour per light are kept from the plan file; edit them there for fine control.':
    '每盏灯的亮度、色温和颜色保留自户型文件；如需精细控制请在文件中编辑。',
  'All ACs': '全部空调',
  'all ACs': '全部空调',
  'Turn off': '关闭',
  'Turn on': '开启',
  'Leave as is': '保持不变',

  /* editor: choice() option values (floor kinds, light kinds, walls,
     furniture types, scene icons, opening types) */
  'oak': '橡木',
  'walnut': '胡桃木',
  'tile': '瓷砖',
  'stone': '石材',
  'ceiling': '吸顶灯',
  'pendant': '吊灯',
  'spots': '射灯',
  'floor': '落地灯',
  'table': '桌灯',
  'strip': '灯带',
  'north': '北墙',
  'east': '东墙',
  'south': '南墙',
  'west': '西墙',
  'rug': '地毯',
  'sofa': '沙发',
  'armchair': '扶手椅',
  'coffeeTable': '茶几',
  'tv': '电视',
  'sideboard': '边柜',
  'diningSet': '餐桌椅',
  'island': '中岛',
  'kitchen': '橱柜',
  'fridge': '冰箱',
  'bed': '床',
  'nightstand': '床头柜',
  'dresser': '梳妆台',
  'plant': '绿植',
  'vanity': '浴室柜',
  'bathtub': '浴缸',
  'toilet': '马桶',
  'desk': '书桌',
  'wardrobe': '衣柜',
  'bookshelf': '书架',
  'stairs': '楼梯',
  'sun': '太阳',
  'film': '电影',
  'moon': '月亮',
  'door': '门',
  'open': '开放通道',
  'window': '窗户',
  'power': '电源',
  'sparkles': '闪光',
  'room': '室温传感器', // usedMap pill: "<AC name> · room"

  /* editor: Smart Life panel + regions */
  'Central Europe': '中欧',
  'Western Europe': '西欧',
  'Western America': '美洲西部',
  'Eastern America': '美洲东部',
  'China': '中国',
  'India': '印度',
  'Singapore': '新加坡',
  'Talking to Smart Life…': '正在连接 Smart Life…',
  'Connected, but this account has no devices yet.': '已连接，但此账号尚无设备。',
  'device': '设备',
  'no functions reported': '未报告功能',
  'Connecting works inside the House Control app (this is the browser preview).':
    '连接功能需在 House Control 应用内使用（当前为浏览器预览）。',
  'Smart Life account': 'Smart Life 账号',
  'Signed in': '已登录',
  'Refresh devices': '刷新设备',
  'Sign out': '退出登录',
  'Pick a lamp or an AC on the plan, choose its device under “Smart Life device”, then press “Save & apply”.':
    '在平面图上选择一盏灯或一台空调，在“Smart Life 设备”下选择对应设备，然后点按“保存并应用”。',
  'Requesting a login code…': '正在请求登录码…',
  'Smart Life login QR code': 'Smart Life 登录二维码',
  'Scan this code with the Smart Life app (the scan icon on the Home tab) and confirm the login. Waiting…':
    '用 Smart Life 应用扫描此码（首页的扫一扫图标）并确认登录。等待中…',
  'The code expired. Press “Show QR code” again.': '二维码已过期，请再次点按“显示二维码”。',
  'Sign in with the Smart Life app': '用 Smart Life 应用登录',
  'In the Smart Life app open Me → ⚙ Settings → Account and Security and copy the User Code at the bottom.':
    '在 Smart Life 应用中打开“我的 → ⚙ 设置 → 账号与安全”，复制底部的用户代码。',
  'Type it here and press “Show QR code”.': '在此输入并点按“显示二维码”。',
  'Scan the code with the Smart Life app and confirm.': '用 Smart Life 应用扫码并确认。',
  'User Code': '用户代码',
  'Show QR code': '显示二维码',
  'Free and needs no Tuya developer account: this is the same sign-in the Home Assistant integration uses. The session is stored only on this Mac.':
    '免费且无需涂鸦开发者账号：与 Home Assistant 集成使用相同的登录方式。会话仅存储在这台 Mac 上。',
  '•••••••• (saved — leave empty to keep)': '••••••••（已保存 — 留空保持不变）',
  'Advanced: Tuya Cloud project instead': '高级：改用涂鸦云项目',
  'Only if you already have a project on platform.tuya.com with your app account linked. The QR sign-in above takes priority when both are set.':
    '仅当你已在 platform.tuya.com 有项目且关联了应用账号时使用。两者都设置时，上方的扫码登录优先。',
  'Data center': '数据中心',
  'Save & fetch devices': '保存并获取设备',

  /* editor: file actions + phone layout */
  'Browser preview: the plan was downloaded instead of applied': '浏览器预览：户型已下载，未直接应用',
  'Saved': '已保存',
  'Saved — the menu bar panel now shows this home': '已保存 — 菜单栏面板已显示此户型',
  'Plan exported': '户型已导出',
  'Plan imported — review it and press “Save & apply”': '户型已导入 — 请检查后点按“保存并应用”',
  'Details': '详情',
  'Resize details': '调整详情高度',
  'Items': '项目',
  'Add': '添加',
  'Done': '完成',
  'Add to the plan': '添加到户型',
  'Cancel': '取消',
  'Save them before closing? Saved plans reach your paired computer too.':
    '关闭前保存更改？已保存的户型也会同步到配对的电脑。',
  'Save and close': '保存并关闭',
  'Discard changes': '放弃更改',
  'Keep editing': '继续编辑',
  'Close': '关闭',
  'Plan': '平面图',
  'Close details': '关闭详情',
  'Save': '保存',

  /* connections (editor/connections.js) */
  'Tuya, Smart Life and the many brands built on them': '涂鸦、Smart Life 及众多基于它们的品牌',
  'Everything it runs: Zigbee, Matter, Nest, Xiaomi, Sonoff…': '它能驱动的一切：Zigbee、Matter、Nest、小米、Sonoff…',
  'A Hue Bridge on this network. No account needed': '此网络上的 Hue 桥接器，无需账号',
  'HomeKit and Matter accessories, through your iPhone': '通过 iPhone 使用 HomeKit 与 Matter 配件',
  'Lights and plugs': '灯具与插座',
  'Temperature sensors': '温度传感器',
  'Demo mode': '演示模式',
  'Set up on your iPhone': '在 iPhone 上设置',
  'Set it up on your iPhone': '在 iPhone 上设置',
  'Not connected': '未连接',
  'Connected': '已连接',
  'Lamps and ACs stay simulated until you link them: pick one on the plan, then choose its device under “Real device”. One home can mix them all.':
    '灯具和空调在连接真实设备前为模拟状态：在平面图上选择一个，然后在“真实设备”下选择对应设备。一个家可以混合使用所有平台。',
  'Asking for the devices…': '正在获取设备…',
  'Connected, but no lamps, air conditioners or temperature sensors were found.':
    '已连接，但未找到灯具、空调或温度传感器。',
  'Online': '在线',
  'Offline': '离线',
  'offline': '离线',
  'Disconnect': '断开连接',
  'Server': '服务器',
  'Long-lived access token': '长期访问令牌',
  'Connecting…': '连接中…',
  'Connect': '连接',
  'On your network': '局域网内',
  'Looking for Home Assistant…': '正在查找 Home Assistant…',
  'Selected': '已选择',
  'Use': '使用',
  'None found by itself. Type its address below.': '未自动找到，请在下方输入地址。',
  'Look again': '重新查找',
  'Address': '地址',
  'Access token': '访问令牌',
  'In Home Assistant, open your profile (your name at the bottom left) → Security.':
    '在 Home Assistant 中打开你的个人资料（左下角你的名字）→ 安全。',
  'Under “Long-lived access tokens” press Create token, name it “House Control”, copy it here.':
    '在“长期访问令牌”下点按创建令牌，命名为“House Control”，复制到这里。',
  'The token stays on this Mac (and goes to the iPhones you paired, over their encrypted link). Lights, switches, climate devices and temperature sensors appear here.':
    '令牌保留在这台 Mac 上（并通过加密连接发送到你配对的 iPhone）。灯具、开关、空调设备和温度传感器会显示在这里。',
  'Nobody pressed the button in time. Try again.': '无人及时按下按钮，请重试。',
  'the Hue Bridge': 'Hue 桥接器',
  'Bridge': '桥接器',
  'Pairing': '配对中',
  'Pair': '配对',
  'Hue Bridge': 'Hue 桥接器',
  'Press the round button on the bridge': '请按下桥接器上的圆形按钮',
  'Try again': '重试',
  'The big button on top of the Hue Bridge lets one app in for 30 seconds. House Control keeps the key it gets, on this Mac.':
    'Hue 桥接器顶部的大按钮允许一个应用在 30 秒内接入。House Control 会将获得的密钥保存在这台 Mac 上。',
  'Looking for Hue Bridges…': '正在查找 Hue 桥接器…',
  'No bridge found by itself. Type its address below (the Hue app shows it under Settings → My Hue system).':
    '未自动找到桥接器，请在下方输入地址（Hue 应用的“设置 → 我的 Hue 系统”中可查看）。',
  'Or by address': '或通过地址',
  'Bridge address': '桥接器地址',
  'From your iPhone': '来自你的 iPhone',
  'Forget this list': '忘记此列表',
  'Pair your iPhone with this Mac: right-click the menu bar icon → Pair iPhone….':
    '将 iPhone 与这台 Mac 配对：右键点击菜单栏图标 → 配对 iPhone…。',
  'On the iPhone: House Control → Settings → Apple Home → Connect, and allow access to your Home data.':
    '在 iPhone 上：House Control → 设置 → Apple Home → 连接，并允许访问家庭数据。',
  'Its lamps, air conditioners and thermometers appear here. Link them like any other device.':
    '它的灯具、空调和温度计会显示在这里，像其他设备一样连接即可。',
  'Apple lets only iPhone, iPad and App Store apps use HomeKit, so the iPhone app switches these devices. On the Mac they show what you set, but stay simulated.':
    'Apple 只允许 iPhone、iPad 和 App Store 应用使用 HomeKit，因此由 iPhone 应用开关这些设备。在 Mac 上它们会显示你的设置，但保持模拟状态。',
  'None — estimated': '无 — 使用估算',
  'Not linked — simulated': '未连接 — 模拟',
  'Real device': '真实设备',
  'Simulated. Connect Smart Life, Home Assistant, Philips Hue or Apple Home to control the real one.':
    '当前为模拟。连接 Smart Life、Home Assistant、Philips Hue 或 Apple Home 以控制真实设备。',
  'Open Connections': '打开“连接”',
  'Matched: an on/off switch': '已匹配：开关型设备',
  'This device was not found in its platform right now.': '当前在其平台上未找到此设备。',
  'Loading your devices…': '正在加载设备…',
  'Device': '设备',
  'On/off sends the linked Smart Life Tap-to-Run IR commands. Power state is estimated.':
    '开/关将发送已连接的 Smart Life 一键执行红外命令，电源状态为估算。',
  'Switched from your iPhone; simulated on this Mac.': '由 iPhone 切换；在这台 Mac 上为模拟。',
  'Room temperature': '室温',
  'Thermometer': '温度计',
  'A temperature sensor in the same room. Without one, the AC’s own reading is used, or the temperature is estimated.':
    '同一房间的温度传感器。没有时使用空调自身的读数，或估算温度。',

  /* plan validation errors (config.js) */
  'Plan must be a JSON object': '户型必须是 JSON 对象',
  'Plan needs at least one room in "rooms"': '户型在 "rooms" 中至少需要一个房间',
  'A scene is missing an "id"': '有个场景缺少 "id"',
  'A room': '一个房间',
  'A light': '一盏灯',
  'An AC': '一台空调',

  /* agent console (agent/console.js) + activity summaries (agent/tools.js) */
  'Any chat': '任意聊天',
  'Code & agents': '代码与智能体',
  'Over the internet': '通过互联网',
  'This Mac only': '仅限这台 Mac',
  'AI Access': 'AI 访问',
  'Let ChatGPT, Claude or any AI assistant see and run your home — through a private link that lives only as long as you want it to.':
    '让 ChatGPT、Claude 或任意 AI 助手通过一条仅在你需要时存在的私密链接，查看并操控你的家。',
  'Copied': '已复制',
  'Copy for a chat': '复制给聊天使用',
  'Open the guide': '打开指南',
  'Your private link': '你的私密链接',
  'Make a new link; the current one stops working': '生成新链接；当前链接将失效',
  'New link': '新链接',
  'Connect an assistant': '连接助手',
  '1 hour': '1 小时',
  '8 hours': '8 小时',
  'Never': '永不',
  'What it may do': '权限',
  'Lights, climate and scenes': '灯光、空调与场景',
  'Switch and dim lights, set air conditioners, run scenes': '开关与调暗灯光、设置空调、运行场景',
  'Your 3D home': '你的 3D 户型',
  'Rebuild rooms from photos, move furniture, add devices — always undoable':
    '根据照片重建房间、移动家具、添加设备 — 均可撤销',
  'Stop the link automatically': '自动停止链接',
  'Undo home edit': '撤销户型修改',
  'Activity': '动态',
  'Private by design': '隐私设计',
  'Runs on this Mac. No House Control server, no account, nothing stored anywhere else.':
    '运行在这台 Mac 上。没有 House Control 服务器，没有账号，数据不存储在其他任何地方。',
  'The link holds a 128-bit secret. Without it every address answers “not found”.':
    '链接包含 128 位密钥。没有它，所有地址都返回“未找到”。',
  'Stop ends it at once — the address itself stops existing. Each start makes a new one.':
    '停止会立即终止它 — 地址本身不复存在。每次启动都会生成新地址。',
  'Device IDs and sign-ins never leave the Mac. Cloudflare only relays the encrypted connection.':
    '设备 ID 和登录信息永不离开这台 Mac。Cloudflare 只转发加密连接。',
  'Copy': '复制',
  'Start AI Access to get the address': '启动 AI 访问以获取地址',
  'Start AI Access to get the link': '启动 AI 访问以获取链接',
  'Works with assistants that can open web pages: ChatGPT, Claude, Gemini, Perplexity, Grok.':
    '支持能打开网页的助手：ChatGPT、Claude、Gemini、Perplexity、Grok。',
  'above and paste it into a new conversation.': '上方的按钮，粘贴到新对话中。',
  'Add what you want:': '加上你的需求：',
  '“dim the living room to 30% and cool the bedroom to 22°”': '“把客厅调暗到 30%，卧室制冷到 22°”',
  'The assistant reads the guide behind the link and opens the matching action links. Watch them land below.':
    '助手会阅读链接后的指南并打开相应的操作链接，在下方观看执行过程。',
  'For photos of your rooms and edits to the 3D model, connect it as a connector (Claude, ChatGPT) instead — that needs more than opening links.':
    '如需房间照片与 3D 模型编辑，请改为以连接器方式连接（Claude、ChatGPT）— 这需要的不只是打开链接。',
  'In Claude open': '在 Claude 中打开',
  'Name it': '命名为',
  'and paste this address:': '并粘贴此地址：',
  'In a chat, turn it on from the tools menu and ask away — or attach photos:':
    '在聊天中从工具菜单开启它并提问 — 或附上照片：',
  '“here is my living room, rebuild it in 3D”': '“这是我的客厅，用 3D 重建它”',
  'In ChatGPT open': '在 ChatGPT 中打开',
  'and turn on': '并开启',
  'Create': '创建',
  'a connector named': '一个名为',
  'with this MCP address and no authentication:': '的连接器，使用此 MCP 地址且无需认证：',
  'In a chat choose Developer mode, add House Control, and talk to your home.':
    '在聊天中选择 Developer mode，添加 House Control，然后与你的家对话。',
  'No developer mode? “Copy for a chat” works in any ChatGPT conversation that can browse.':
    '没有开发者模式？“复制给聊天使用”可在任何能浏览网页的 ChatGPT 对话中使用。',
  'Cursor, Windsurf, VS Code and other MCP clients': 'Cursor、Windsurf、VS Code 及其他 MCP 客户端',
  'Any agent or script': '任意智能体或脚本',
  '— plain HTTP with JSON. Tools:': '— 纯 HTTP + JSON。工具：',
  ', run one:': '，运行一个：',
  ', OpenAPI:': '，OpenAPI：',
  'now': '刚刚',
  'Waiting for your assistant. What it reads and does shows up here, live.':
    '正在等待你的助手。它读取和执行的内容会实时显示在这里。',
  'Nothing yet. Start AI Access, give the link to an assistant, and watch it work here.':
    '暂无动态。启动 AI 访问，把链接给助手，在这里观看它工作。',
  'Starting…': '启动中…',
  'Opening a private tunnel…': '正在打开私密隧道…',
  'Live': '运行中',
  'Stopped': '已停止',
  'One-time setup': '一次性设置',
  'This Mac': '这台 Mac',
  'Internet': '互联网',
  'Stop AI Access': '停止 AI 访问',
  'Start AI Access': '启动 AI 访问',
  'Get Cloudflare’s tunnel once': '一次性获取 Cloudflare 隧道',
  'Over the internet, your Mac is reached through Cloudflare’s free quick tunnel (':
    '通过互联网访问这台 Mac 使用 Cloudflare 的免费快速隧道（',
  ', about 20 MB, from Cloudflare’s GitHub). No Cloudflare account is needed.':
    '，约 20 MB，来自 Cloudflare 的 GitHub）。无需 Cloudflare 账号。',
  'Downloading…': '下载中…',
  'Download': '下载',
  'Use this Mac only': '仅使用这台 Mac',
  'Or in Terminal:': '或在终端中：',
  'AI Access stopped': 'AI 访问已停止',
  'Something went wrong.': '出了点问题。',
  'Only apps on this Mac can open it: Claude Code, Cursor, VS Code, LM Studio, your own scripts. See':
    '只有这台 Mac 上的应用能打开它：Claude Code、Cursor、VS Code、LM Studio 或你自己的脚本。见',
  'below.': '下方。',
  'Paste it into any assistant with your request —': '将它连同你的需求一起粘贴给任意助手 —',
  '“turn off every light except the bedroom”': '“关掉除卧室外的所有灯”',
  'Link is live': '链接已生效',
  'Stopped — the link no longer works': '已停止 — 链接已失效',
  'Undid the last floor plan change': '已撤销上一次户型修改',
  'Looked at the home': '查看了户型',
  'Read the floor plan': '读取了户型图',
  'Replaced the floor plan': '已替换户型图',
  'Looked at the 3D model': '查看了 3D 模型',
};

const MODE_ZH = { Cool: '制冷', Heat: '制热', Dry: '除湿', Fan: '送风', Auto: '自动', Idle: '待机' };
const MODE_KEY_ZH = { cool: '制冷', heat: '制热', dry: '除湿', fan: '送风', auto: '自动' };
const WALL_ZH = { north: '北墙', east: '东墙', south: '南墙', west: '西墙' };
// Labels the editor lowercases into "Add …" titles, plus the raw kind names
// it puts in aria-labels (`Add ${kind}`).
const ADDABLE_ZH = {
  room: '房间', lamp: '灯具', light: '灯具', 'air conditioner': '空调', ac: '空调',
  door: '门', window: '窗户', stairs: '楼梯', furniture: '家具', floor: '楼层',
  scene: '场景', opening: '开口',
  rooms: '房间', lights: '灯具', 'air conditioners': '空调',
  'doors & windows': '门窗', scenes: '场景',
};
const CAP_ZH = { brightness: '亮度', 'white temperature': '色温', colour: '颜色', color: '颜色', temp: '色温' };

// Template-built strings. A pattern function returning undefined means "not
// really a match" and translation falls through to the next pattern.
const PATTERNS = [
  [/^(\d+) min left$/, (m) => `剩余 ${m[1]} 分钟`],
  [/^(\d+) h (\d+) min left$/, (m) => `剩余 ${m[1]} 小时 ${m[2]} 分钟`],
  [/^Playing · (.+)$/, (m) => `播放中 · ${m[1]}`],
  [/^Paused · (.+)$/, (m) => `已暂停 · ${m[1]}`],
  /* counts and statuses */
  [/^(\d+) of (\d+)$/, (m) => `${m[1]}/${m[2]}`],
  [/^· (\d+) of (\d+) on$/, (m) => `· 已开 ${m[1]}/${m[2]}`],
  [/^(\d+) lights? on$/, (m) => `${m[1]} 盏灯开着`],
  [/^(\d+) on$/, (m) => `已开 ${m[1]}`],
  [/^(\d+) rooms?$/, (m) => `${m[1]} 个房间`],
  [/^(\d+) floors?$/, (m) => `${m[1]} 层`],
  [/^(\d+) lights?$/, (m) => `${m[1]} 盏灯`],
  [/^(\d+) ACs?$/, (m) => `${m[1]} 台空调`],
  [/^(\d+) devices?$/, (m) => `${m[1]} 台设备`],
  [/^(\d+) rules?$/, (m) => `${m[1]} 条规则`],
  [/^(\d+) connected$/, (m) => `已连接 ${m[1]} 个`],
  [/^(\d+) linked to real devices$/, (m) => `${m[1]} 个已连接真实设备`],
  [/^floor (\d+) of (\d+)$/, (m) => `第 ${m[1]}/${m[2]} 层`],
  [/^· unsaved changes$/, () => '· 未保存的更改'],

  /* temperatures and AC status */
  [/^Room ([\d.]+)°$/, (m) => `室温 ${m[1]}°`],
  [/^([\d.]+)° inside$/, (m) => `室内 ${m[1]}°`],
  [/^· AC (\d+)°$/, (m) => `· 空调 ${m[1]}°`],
  [/^(Cool|Heat|Dry|Fan|Auto|Idle) (\d+)°$/, (m) => `${MODE_ZH[m[1]]} ${m[2]}°`],
  [/^(.+) → (\d+)° (cool|heat|dry|fan|auto)$/, (m, tr) => `${tr(m[1])} → ${m[2]}° ${MODE_KEY_ZH[m[3]]}`],
  [/^Colour (#[0-9a-fA-F]+)$/, (m) => `颜色 ${m[1]}`],
  [/^(north|east|south|west) wall$/, (m) => WALL_ZH[m[1]]],

  /* names in titles / aria-labels / toasts */
  [/^(.+) settings$/, (m, tr) => `${tr(m[1])} 设置`],
  [/^(.+) power$/, (m, tr) => `${tr(m[1])} 电源`],
  [/^Add to (.+)$/, (m) => (ADDABLE_ZH[m[1]] ? `添加${ADDABLE_ZH[m[1]]}` : undefined)],
  [/^Add (?:a |an )?(.+)$/, (m) => (ADDABLE_ZH[m[1]] ? `添加${ADDABLE_ZH[m[1]]}` : undefined)],
  [/^Remove (.+)$/, (m, tr) => `移除${tr(m[1])}`],
  [/^Edit (.+)$/, (m, tr) => `编辑${tr(m[1])}`],
  [/^Copy the rooms of (.+), or start with one room as big as it and divide it up\.$/,
    (m, tr) => `复制${tr(m[1])}的房间，或先建一个同样大小的房间再划分。`],
  [/^Copy the rooms of (.+)$/, (m, tr) => `复制${tr(m[1])}的房间`],
  [/^Copy (.+)$/, (m, tr) => `复制${tr(m[1])}`],
  [/^(.+) added$/, (m, tr) => `已添加${tr(m[1])}`],
  [/^(.+) removed$/, (m, tr) => `已移除${tr(m[1])}`],
  [/^(.+) is empty$/, (m, tr) => `${tr(m[1])}为空`],
  [/^(.+) shows faintly under this floor, with its stairs, so walls and stairs line up\.$/,
    (m, tr) => `${tr(m[1])}在此楼层下方淡淡显示，连同其楼梯，以便墙体与楼梯对齐。`],
  [/^Takes its (\d+) rooms with their lamps, ACs, furniture, doors and windows\.$/,
    (m) => `将一并移除其 ${m[1]} 个房间及其中灯具、空调、家具、门窗。`],
  [/^(\d+) rooms copied from (.+)$/, (m, tr) => `已从${tr(m[2])}复制 ${m[1]} 个房间`],
  [/^Empty: the home’s wall height \(([\d.]+) m\)\. Floors stack in this order; the 3D view shows one floor at a time, with the floors under it\.$/,
    (m) => `留空则使用全屋墙高（${m[1]} 米）。楼层按此顺序堆叠；3D 视图一次显示一层，并显示其下方楼层。`],
  // Before the generic "… lights / … ACs" patterns below, which would
  // otherwise swallow "Off: all lights" whole.
  [/^(On|Off|Set): (.+)$/, (m, tr) => {
    const verb = { On: '开启', Off: '关闭', Set: '已设置' }[m[1]];
    return `${verb}：${m[2].split(', ').map((n) => tr(n)).join('、')}`;
  }],
  [/^(.+) AC$/, (m, tr) => `${tr(m[1])}空调`],
  [/^(.+) copy$/, (m, tr) => `${tr(m[1])} 副本`],
  [/^(.+) lights$/, (m, tr) => `${tr(m[1])}的灯`],
  [/^(.+) ACs$/, (m, tr) => `${tr(m[1])}的空调`],
  [/^(.+) — (.+)$/, (m, tr) => {
    const a = tr(m[1]);
    const b = tr(m[2]);
    return a !== m[1] || b !== m[2] ? `${a} — ${b}` : undefined;
  }],

  /* connections */
  [/^(\d+) devices in your account$/, (m) => `你的账号中有 ${m[1]} 台设备`],
  [/^(\d+) devices from (.+)$/, (m, tr) => `来自${tr(m[2])}的 ${m[1]} 台设备`],
  [/^sent (.+)$/, (m) => `发送于 ${m[1]}`],
  [/^version (.+)$/, (m) => `版本 ${m[1]}`],
  [/^waiting (\d+) s$/, (m) => `等待 ${m[1]} 秒`],
  [/^User Code (.+)$/, (m) => `用户代码 ${m[1]}`],
  [/^(.+) disconnected$/, (m, tr) => `${tr(m[1])} 已断开连接`],
  [/^Connected to (.+)$/, (m) => `已连接至 ${m[1]}`],
  [/^Paired with (.+)$/, (m, tr) => `已与 ${tr(m[1])} 配对`],
  [/^(.+) \(offline\)$/, (m, tr) => `${tr(m[1])}（离线）`],
  [/^(.+): (.+) \(not found now\)$/, (m) => `${m[1]}：${m[2]}（当前未找到）`],
  [/^Matched what it can do: (.+)$/,
    (m) => `已匹配其功能：${m[1].split(', ').map((c) => CAP_ZH[c] || c).join('、')}`],
  [/^(.+) \((eu|eu-w|us|us-e|cn|in|sg)\)$/, (m, tr) => `${tr(m[1])} (${m[2]})`],

  /* plan sync, import, agent summaries */
  [/^Updated from (.+)$/, (m, tr) => `已从${tr(m[1])}更新`],
  [/^(.+) saved a newer plan\. Saving here replaces it\.$/,
    (m, tr) => `${tr(m[1])}保存了更新的户型。在此保存将覆盖它。`],
  [/^Not a valid plan: (.+)$/, (m, tr) => `不是有效的户型：${tr(m[1])}`],
  [/^Could not read the file: (.+)$/, (m) => `无法读取文件：${m[1]}`],
  [/^⚠ (.+)$/, (m, tr) => `⚠ ${tr(m[1])}`],
  [/^(\d+) h (\d+) min left$/, (m) => `还剩 ${m[1]} 小时 ${m[2]} 分钟`],
  [/^(\d+) min left$/, (m) => `还剩 ${m[1]} 分钟`],
  [/^(\d+) min$/, (m) => `${m[1]} 分钟前`],

  /* plan validation errors (config.js) */
  [/^Plan "(.+)" not found \(HTTP (\d+)\)$/, (m) => `未找到户型“${m[1]}”（HTTP ${m[2]}）`],
  [/^Plan "(.+)" is not valid JSON: (.+)$/, (m) => `户型“${m[1]}”不是有效的 JSON：${m[2]}`],
  [/^Duplicate floor id "(.+)"$/, (m) => `楼层 id 重复：“${m[1]}”`],
  [/^Duplicate id "(.+)"$/, (m) => `id 重复：“${m[1]}”`],
  [/^Furniture #(\d+)$/, (m) => `家具 #${m[1]}`],
  [/^Opening #(\d+)$/, (m) => `开口 #${m[1]}`],
  [/^(.+) is missing an "id"$/, (m, tr) => `${tr(m[1])}缺少 "id"`],
  [/^(.+) is on unknown floor "(.+)"$/, (m, tr) => `${tr(m[1])}位于未知楼层“${m[2]}”`],
  [/^Room "(.+)" needs "rect": \[x, z, width, depth\]$/,
    (m) => `房间“${m[1]}”需要 "rect": [x, z, width, depth]`],
  [/^Room "(.+)" has an empty rect$/, (m) => `房间“${m[1]}”的 rect 为空`],
  [/^Room "(.+)"$/, (m) => `房间“${m[1]}”`],
  [/^Opening #(\d+) needs "from" and "to" points$/, (m) => `开口 #${m[1]} 需要 "from" 与 "to" 点`],
  [/^Opening #(\d+) must be axis-aligned$/, (m) => `开口 #${m[1]} 必须与轴对齐`],
  [/^Light "(.+)" refers to unknown room "(.+)"$/, (m) => `灯具“${m[1]}”引用了未知房间“${m[2]}”`],
  [/^Light "(.+)" has unknown type "(.+)" \(use (.+)\)$/,
    (m) => `灯具“${m[1]}”类型未知“${m[2]}”（可用：${m[3]}）`],
  [/^Light "(.+)" needs "pos": \[x, z\]$/, (m) => `灯具“${m[1]}”需要 "pos": [x, z]`],
  [/^AC "(.+)" refers to unknown room "(.+)"$/, (m) => `空调“${m[1]}”引用了未知房间“${m[2]}”`],
  [/^AC "(.+)" needs "pos": \[x, z\]$/, (m) => `空调“${m[1]}”需要 "pos": [x, z]`],
  [/^AC "(.+)" needs "wall": one of (.+)$/, (m) => `空调“${m[1]}”需要 "wall"，取值为 ${m[2]} 之一`],
];

let active = false;
let installed = false;
let applying = false;

function wantsZh() {
  try {
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang) return lang.toLowerCase().startsWith('zh');
  } catch { /* no location (tests) */ }
  return (navigator.language || '').toLowerCase().startsWith('zh');
}

// Translate one trimmed string. Order: exact dictionary, then " · " segments
// (tile subtitles, status lines), then template patterns.
function translate(s, depth) {
  if (!s || depth > 4 || !/[A-Za-z]/.test(s)) return s;
  const exact = DICT[s];
  if (exact !== undefined) return exact;
  if (s.endsWith(' ·')) { // status line trimmed of its trailing space: "… · 2 ACs ·"
    const inner = s.slice(0, -2);
    const out = translate(inner, depth + 1);
    if (out !== inner) return `${out} ·`;
  }
  if (s.includes(' · ')) {
    const parts = s.split(' · ');
    const out = parts.map((p) => translate(p, depth + 1));
    if (out.some((p, i) => p !== parts[i])) return out.join(' · ');
  }
  for (const [re, fn] of PATTERNS) {
    const m = re.exec(s);
    if (!m) continue;
    const out = fn(m, (t) => translate(t, depth + 1));
    if (out !== undefined) return out;
  }
  return s;
}

/** Translate a string for zh-CN; identity when localization is inactive. */
export function tr(s) {
  return active && typeof s === 'string' ? translate(s, 0) : s;
}

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'label'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'TEXTAREA', 'NOSCRIPT']);

function skipped(node) {
  for (let el = node.nodeType === 1 ? node : node.parentElement; el; el = el.parentElement) {
    if (SKIP_TAGS.has((el.tagName || '').toUpperCase())) return true;
    if (el.isContentEditable) return true;
    if (el.getAttribute?.('translate') === 'no') return true;
  }
  return false;
}

function translateText(node) {
  const value = node.data;
  if (!value || !/[A-Za-z]/.test(value) || skipped(node)) return;
  const [, lead, core, tail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(value);
  if (!core) return;
  const out = translate(core, 0);
  // Compare before setting: our own characterData mutation then re-enters the
  // observer, finds Chinese (or an unchanged string), and stops there.
  if (out !== core) node.data = lead + out + tail;
}

function translateAttr(el, attr) {
  const value = el.getAttribute(attr);
  if (!value || !/[A-Za-z]/.test(value)) return;
  const [, lead, core, tail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(value);
  if (!core) return;
  const out = translate(core, 0);
  if (out !== core) el.setAttribute(attr, lead + out + tail);
}

function translateElement(el) {
  if (skipped(el)) return;
  for (const attr of ATTRS) translateAttr(el, attr);
}

function translateTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  if (root.nodeType === 1) translateElement(root);
  // SHOW_ELEMENT (1) | SHOW_TEXT (4); the walker yields descendants, not root.
  const walker = document.createTreeWalker(root, 1 | 4);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  for (const n of nodes) {
    if (n.nodeType === 3) translateText(n);
    else translateElement(n);
  }
}

function onMutations(mutations) {
  if (applying) return;
  applying = true;
  try {
    for (const mu of mutations) {
      if (mu.type === 'characterData') translateText(mu.target);
      else if (mu.type === 'attributes') {
        if (!skipped(mu.target)) translateAttr(mu.target, mu.attributeName);
      } else if (mu.type === 'childList') {
        for (const node of mu.addedNodes) translateTree(node);
      }
    }
  } finally {
    applying = false;
  }
}

/**
 * Install the zh-CN DOM translator if the UI language calls for it.
 * Call once, before any view builds its DOM. Returns whether it is active.
 */
export function installI18n() {
  if (installed) return active;
  installed = true;
  if (!wantsZh()) return false;
  active = true;
  document.documentElement.lang = 'zh-CN';
  if (document.title) document.title = translate(document.title.trim(), 0);
  const start = () => {
    translateTree(document.body);
    new MutationObserver(onMutations).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
  return true;
}
