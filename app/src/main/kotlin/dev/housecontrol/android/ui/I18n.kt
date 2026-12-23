package dev.housecontrol.android.ui

import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text as MaterialText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.TextUnit
import java.util.Locale

/**
 * zh-CN localization without touching every call site: the [Text] wrappers below shadow
 * material3's Text in this package and run every string through [tr]. On a non-Chinese
 * device [tr] is the identity. User and device names pass through unchanged unless they
 * happen to match a dictionary entry (demo plan/scene/room names do, on purpose).
 *
 * Dictionary keys are the full English strings as composed at runtime (concatenations
 * joined). Help texts keep their **bold** markers in both key and translation; because
 * `bold()` strips the markers before the AnnotatedString reaches [Text], lookup also
 * tries the marker-stripped form of every key.
 */
fun tr(s: String): String {
    if (Locale.getDefault().language != "zh" || s.isEmpty()) return s
    dictionary[s]?.let { return it }
    val lower = s.lowercase()
    dictionaryLower[lower]?.let { return it }
    strippedLower[lower]?.let { return it }
    for ((pattern, replace) in patterns) {
        pattern.matchEntire(s)?.let { return replace(it) }
    }
    // Capability/mode lists from a platform: "color_temp, hs", "cool, heat, dry".
    if (s.contains(", ") && s.all { it.isLowerCase() || it == '_' || it == ',' || it == ' ' }) {
        val parts = s.split(", ")
        if (parts.any { it in tokens }) return parts.joinToString("、") { tokens[it] ?: it }
    }
    // Composites joined for display: translate each part, keep names as they are.
    for (separator in listOf("\n", " · ")) {
        if (separator in s) {
            val parts = s.split(separator)
            val translated = parts.map { tr(it) }
            if (translated != parts) return translated.joinToString(separator)
        }
    }
    return s
}

/** Capability and HVAC-mode words a platform lists in a device's detail line. */
private val tokens = mapOf(
    "brightness" to "亮度", "temp" to "色温", "color" to "颜色", "color_temp" to "色温",
    "onoff" to "开/关", "white" to "白光",
    "off" to "关闭", "heat" to "制热", "cool" to "制冷", "heat_cool" to "自动冷热",
    "auto" to "自动", "dry" to "除湿", "fan_only" to "送风",
)

/** Interpolated strings: names, counts, addresses and nested errors stay as they are. */
private val patterns: List<Pair<Regex, (MatchResult) -> String>> = listOf(
    Regex("^(Smart Life|Home Assistant|Philips Hue|Apple Home): (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "${m.groupValues[1]}：${tr(m.groupValues[2])}" },
    Regex("^(.+) \\(code ([^)]+)\\)\$") to { m -> "${tr(m.groupValues[1])}（代码 ${m.groupValues[2]}）" },
    Regex("^Paired with (.+)\$") to { m -> "已与 ${m.groupValues[1]} 配对" },
    Regex("^Keep (.+)’s\$") to { m -> "保留 ${m.groupValues[1]} 的" },
    Regex("^(.+) · waiting (\\d+) s\$") to { m -> "${m.groupValues[1]} · 等待 ${m.groupValues[2]} 秒" },
    Regex("^waiting (\\d+) s\$") to { m -> "等待 ${m.groupValues[1]} 秒" },
    Regex("^version (.+)\$") to { m -> "版本 ${m.groupValues[1]}" },
    Regex("^(\\d+) real devices linked\$") to { m -> "已关联 ${m.groupValues[1]} 台真实设备" },
    Regex("^(\\d+) linked to real devices\$") to { m -> "已关联 ${m.groupValues[1]} 台真实设备" },
    Regex("^Controlling (\\d+) devices\$") to { m -> "正在控制 ${m.groupValues[1]} 台设备" },
    Regex("^(\\d+) devices in your floor plan are now the real thing\\.\$") to
        { m -> "你户型图中的 ${m.groupValues[1]} 台设备现在是真实设备了。" },
    Regex("^Demo · (\\d+) floors, (\\d+) rooms, simulated devices\$") to
        { m -> "演示 · ${m.groupValues[1]} 层，${m.groupValues[2]} 个房间，模拟设备" },
    Regex("^Demo · (\\d+) rooms, simulated devices\$") to
        { m -> "演示 · ${m.groupValues[1]} 个房间，模拟设备" },
    Regex("^(\\d+) rooms\$") to { m -> "${m.groupValues[1]} 个房间" },
    Regex("^(\\d+) devices\$") to { m -> "${m.groupValues[1]} 台设备" },
    Regex("^(.+) · (\\d+) rooms?, (\\d+) devices?\$") to
        { m -> "${m.groupValues[1]} · ${m.groupValues[2]} 个房间，${m.groupValues[3]} 台设备" },
    Regex("^Bring back (.+)\\?\$") to { m -> "恢复 ${tr(m.groupValues[1])}？" },
    Regex("^Unpair from (.+)\\?\$") to { m -> "取消与 ${m.groupValues[1]} 的配对？" },
    Regex("^Replace (.+)\\?\$") to { m -> "替换${tr(m.groupValues[1])}？" },
    Regex("^This phone keeps one home of your own, and (.+) gets the new one too\\.\$") to
        { m -> "这台手机只保存一个你自己的家，${m.groupValues[1]} 也会收到新的家。" },
    Regex("^Changes are saved at once and reach (.+)\\.\$") to
        { m -> "更改会立即保存，并同步到 ${m.groupValues[1]}。" },
    Regex("^used by (.+)\$") to { m -> "已被 ${m.groupValues[1]} 使用" },
    Regex("^Add (\\d+)\$") to { m -> "添加 ${m.groupValues[1]} 个" },
    Regex("^Last synced (.+)\$") to { m -> "上次同步：${m.groupValues[1]}" },
    Regex("^(.+) on X\$") to { m -> "在 X 上的 ${m.groupValues[1]}" },
    Regex("^(.+) on GitHub\$") to { m -> "在 GitHub 上的 ${m.groupValues[1]}" },
    Regex("^The code is on (.+)\$") to { m -> "二维码在 ${m.groupValues[1]} 上" },
    Regex("^“(.+)” was changed both here and on (.+) since they last synced\\. " +
        "The one you keep replaces the other on both\\.\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "“${tr(m.groupValues[1])}”自上次同步以来在这里和 ${m.groupValues[2]} 上都被修改过。你保留的那个将替换两边的另一个。" },
    Regex("^This phone has “(.+)”, (.+) has “(.+)”\\. The one you keep replaces the other on both\\.\$",
        RegexOption.DOT_MATCHES_ALL) to
        { m -> "这台手机有“${tr(m.groupValues[1])}”，${m.groupValues[2]} 有“${tr(m.groupValues[3])}”。你保留的那个将替换两边的另一个。" },
    Regex("^(.+) is back\$") to { m -> "${tr(m.groupValues[1])} 已恢复" },
    Regex("^(.+) arrived from (.+)\$") to { m -> "${tr(m.groupValues[1])} 已从 ${m.groupValues[2]} 到达" },
    Regex("^Updated from (.+)\$") to { m -> "已从 ${m.groupValues[1]} 更新" },
    Regex("^Sent to (.+)\$") to { m -> "已发送到 ${m.groupValues[1]}" },
    Regex("^(.+) is not connected; it gets your plan next time\$") to
        { m -> "${m.groupValues[1]} 未连接；它下次会收到你的户型图" },
    Regex("^(\\d+) lights on\$") to { m -> "${m.groupValues[1]} 盏灯亮着" },
    Regex("^Floor plan of (.+)\$") to { m -> "${tr(m.groupValues[1])} 的户型图" },
    Regex("^“(.+)” is not a web address\$") to { m -> "“${m.groupValues[1]}”不是网址" },
    Regex("^Home Assistant at (.+) did not answer: (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "位于 ${m.groupValues[1]} 的 Home Assistant 没有响应：${tr(m.groupValues[2])}" },
    Regex("^Home Assistant does not know (.+)\\. Is the API enabled\\?\$") to
        { m -> "Home Assistant 不认识 ${m.groupValues[1]}。API 已启用吗？" },
    Regex("^Home Assistant answered (\\d+) (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "Home Assistant 返回了 ${m.groupValues[1]} ${m.groupValues[2]}" },
    Regex("^No Hue Bridge answered at (.+): (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "${m.groupValues[1]} 处没有 Hue Bridge 响应：${tr(m.groupValues[2])}" },
    Regex("^The bridge said: (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "桥接器说：${tr(m.groupValues[1])}" },
    Regex("^The bridge at (.+) did not answer like a Hue Bridge\$") to
        { m -> "${m.groupValues[1]} 处的桥接器响应不像 Hue Bridge" },
    Regex("^The Hue Bridge at (.+) did not answer: (.+)\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "位于 ${m.groupValues[1]} 的 Hue Bridge 没有响应：${tr(m.groupValues[2])}" },
    Regex("^Hue: (.+)\$", RegexOption.DOT_MATCHES_ALL) to { m -> "Hue：${tr(m.groupValues[1])}" },
    Regex("^(.+) did not accept this pairing\\. Pair again on the computer: Pair Phone… " +
        "\\(Pair iPhone… in older versions\\) in House Control's menu\$", RegexOption.DOT_MATCHES_ALL) to
        { m -> "${m.groupValues[1]} 未接受这次配对。请在电脑上重新配对：House Control 菜单中的「Pair Phone…」（旧版本为「Pair iPhone…」）" },
)

private val dictionary: Map<String, String> = mapOf(
    // Brands stay; identity entries restore proper case after SectionTitle uppercases.
    "Smart Life" to "Smart Life",
    "Home Assistant" to "Home Assistant",
    "Philips Hue" to "Philips Hue",
    "Hue Bridge" to "Hue Bridge",
    "Apple Home" to "Apple Home",
    "Mac or PC" to "Mac 或 PC",
    "House Control" to "House Control",

    // Shared words and buttons
    "Settings" to "设置",
    "Devices" to "设备",
    "Scenes" to "场景",
    "Lights" to "灯光",
    "Shortcuts" to "快捷方式",
    "App shortcuts" to "应用快捷方式",
    "Home" to "家",
    "Name" to "名称",
    "Room" to "房间",
    "Connect" to "连接",
    "Disconnect" to "断开连接",
    "Pair" to "配对",
    "Unpair" to "取消配对",
    "Cancel" to "取消",
    "Done" to "完成",
    "Back" to "返回",
    "Later" to "稍后",
    "Replace" to "替换",
    "Refresh" to "刷新",
    "Add" to "添加",
    "None" to "无",
    "On" to "开",
    "Off" to "关",
    "All on" to "全部打开",
    "All off" to "全部关闭",
    "All lights" to "全部灯光",
    "All lights off" to "关闭全部灯光",
    "Turn on" to "打开",
    "Turn off" to "关闭",
    "Sign out" to "退出登录",
    "Sync now" to "立即同步",
    "Look again" to "重新查找",
    "Linked" to "已关联",
    "Simulated" to "模拟",
    "offline" to "离线",
    "Your home" to "你的家",
    "My home" to "我的家",
    "your home" to "你的家",

    // Welcome and new home
    "Welcome to House Control" to "欢迎使用 House Control",
    "Your home as a live 3D model, in your pocket." to "你的家，变成口袋里的实时 3D 模型。",
    "Tap a lamp, drag to dim" to "点按灯具，拖动调光",
    "Lights, colours, air conditioners and scenes, right on the floor plan." to
        "灯光、颜色、空调和场景，都在户型图上直接控制。",
    "Draw it here or on your computer" to "在这里或在电脑上绘制",
    "Rooms, lamps and ACs, on this phone. Pair a Mac or PC any time: both stay in sync." to
        "在这台手机上绘制房间、灯和空调。随时配对 Mac 或 PC：两边保持同步。",
    "Your real devices" to "你的真实设备",
    "Smart Life, Home Assistant and Philips Hue. Until you connect one, everything is simulated." to
        "Smart Life、Home Assistant 和 Philips Hue。在连接其中一个之前，一切都是模拟的。",
    "Home Assistant and Philips Hue. Until you connect one, everything is simulated." to
        "Home Assistant 和 Philips Hue。在连接其中一个之前，一切都是模拟的。",
    "Set up my home" to "设置我的家",
    "Pair with Mac or PC" to "与 Mac 或 PC 配对",
    "Import a floor plan file" to "导入户型文件",
    "Explore the demo home" to "浏览演示之家",
    "New home" to "新建家",
    "What do you call it?" to "你想叫它什么？",
    "Start from" to "从这里开始",
    "One room" to "一个房间",
    "Draw the rest yourself, or add your devices to it" to "其余部分自己绘制，或把设备添加进去",
    "Studio layout" to "开间布局",
    "3 rooms with furniture, to adapt" to "3 个带家具的房间，可自行调整",
    "Apartment layout" to "公寓布局",
    "5 rooms with furniture, to adapt" to "5 个带家具的房间，可自行调整",
    "House on two floors" to "两层住宅",
    "10 rooms and stairs, to adapt" to "10 个房间和楼梯，可自行调整",
    "The editor opens next: drag rooms and lamps with a finger, pinch to zoom. Lamps and air conditioners stay simulated " +
        "until you link them to your real devices." to
        "接下来会打开编辑器：用手指拖动房间和灯，双指捏合缩放。在关联到真实设备之前，灯和空调保持模拟状态。",
    "Create and edit" to "创建并编辑",
    "This phone keeps one home of your own. Export the current one from the editor first if you want to keep it." to
        "这台手机只保存一个你自己的家。如果想保留当前的家，请先从编辑器导出。",
    "Open the home once and its scenes and lamps appear here." to "打开一次家，它的场景和灯就会出现在这里。",
    "Up to four. Press and hold the House Control icon on the home screen to use them; drag one out to keep it on the home screen." to
        "最多四个。在主屏幕上长按 House Control 图标即可使用；把其中一个拖出来即可固定在主屏幕上。",

    // Settings: home and earlier homes
    "No real devices linked" to "未关联真实设备",
    "1 real device linked" to "已关联 1 台真实设备",
    "Apartment" to "公寓",
    "Studio" to "开间",
    "House" to "住宅",
    "Demo · 5 rooms, simulated devices" to "演示 · 5 个房间，模拟设备",
    "Demo · 3 rooms, simulated devices" to "演示 · 3 个房间，模拟设备",
    "Demo · 2 floors, 10 rooms, simulated devices" to "演示 · 2 层，10 个房间，模拟设备",
    "Edit floor plan" to "编辑户型图",
    "Rooms, lamps, air conditioners, furniture" to "房间、灯、空调、家具",
    "Link the plan to your real devices" to "把户型图关联到你的真实设备",
    "Import file" to "导入文件",
    "Export file" to "导出文件",
    "Make your own home here, or pair with House Control on a Mac or PC and the one drawn there arrives by itself." to
        "在这里创建你自己的家，或与 Mac 或 PC 上的 House Control 配对，那边绘制的家会自动同步过来。",
    "Earlier homes" to "以前的家",
    "1 room" to "1 个房间",
    "1 device" to "1 台设备",
    "Bring back" to "恢复",
    "It becomes the home on this phone and on the paired Mac. The home there now is kept here too." to
        "它将成为这台手机和已配对 Mac 上的家。现在那边的家也会保存在这里。",
    "Before a file, the editor or a paired Mac replaces the home, the one there is kept here." to
        "在文件、编辑器或已配对的 Mac 替换家之前，原来的家会保存在这里。",
    "Press and hold the app icon for these. Widgets — your home from above, scenes, lights — and the All lights tile " +
        "are added from the home screen and Quick Settings." to
        "长按应用图标即可使用这些。小部件——俯瞰你的家、场景、灯光——以及「全部灯光」磁贴，可从主屏幕和快捷设置添加。",

    // Settings: Mac or PC sync
    "Connected · up to date" to "已连接 · 已是最新",
    "Connecting…" to "正在连接…",
    "Not syncing" to "未同步",
    "Looking for it on this Wi-Fi…" to "正在当前 Wi-Fi 上查找它…",
    "The floor plan stays on this phone but no longer follows the computer." to
        "户型图保留在这台手机上，但不再跟随电脑。",
    "Changes saved on either one reach the other while both are on the same Wi-Fi: the floor plan, device links, Home Assistant and Hue." to
        "当两者在同一个 Wi-Fi 下时，任一边保存的更改都会到达另一边：户型图、设备关联、Home Assistant 和 Hue。",
    "Optional: a Mac or PC" to "可选：Mac 或 PC",
    "Pair with House Control on a Mac or PC and your home — rooms, lamps, device links, connections — stays the same on both, " +
        "whichever one you edit." to
        "与 Mac 或 PC 上的 House Control 配对，你的家——房间、灯、设备关联、连接——在两边保持一致，无论你在哪边编辑。",

    // Settings: Smart Life and other connections
    "Signed in" to "已登录",
    "No devices linked in this floor plan" to "此户型图未关联设备",
    "Controlling 1 device" to "正在控制 1 台设备",
    "Sign out of Smart Life?" to "退出 Smart Life？",
    "Lights and air conditioners go back to being simulated on this phone." to
        "灯和空调将在这台手机上恢复为模拟设备。",
    "Not signed in" to "未登录",
    "Sign in with your Smart Life or Tuya Smart account and the lamps and air conditioners linked to it in your " +
        "floor plan become the real ones." to
        "使用你的 Smart Life 或 Tuya Smart 账号登录，户型图中关联到它的灯和空调就会变成真实设备。",
    "Connect Smart Life" to "连接 Smart Life",
    "More connections" to "更多连接",
    "Connect your server" to "连接你的服务器",
    "Pair your Hue Bridge" to "配对你的 Hue Bridge",
    "Home Assistant and Hue set up here or on your paired computer work on both, shared over your encrypted link. " +
        "Apple Home exists only on Apple devices: add HomeKit or Matter accessories to Home Assistant to switch them here." to
        "在这里或在已配对的电脑上设置的 Home Assistant 和 Hue 在两边都能使用，通过加密连接共享。" +
        "Apple Home 只存在于 Apple 设备上：把 HomeKit 或 Matter 配件添加到 Home Assistant，即可在这里控制它们。",

    // Settings: about
    "About" to "关于",
    "Version" to "版本",
    "Privacy" to "隐私",
    "No account, no analytics" to "无账号，无分析统计",
    "House Control talks to your own devices: Tuya's servers for Smart Life, your Home Assistant, your Hue Bridge and " +
        "your paired computer. Nothing else leaves this phone." to
        "House Control 只与你自己的设备通信：Smart Life 的涂鸦服务器、你的 Home Assistant、你的 Hue Bridge 和" +
        "你配对的电脑。其他任何数据都不会离开这台手机。",
    "House Control talks to your own devices: your Home Assistant, your Hue Bridge and " +
        "your paired computer. Nothing else leaves this phone." to
        "House Control 只与你自己的设备通信：你的 Home Assistant、你的 Hue Bridge 和你配对的电脑。" +
        "其他任何数据都不会离开这台手机。",
    "Website" to "网站",
    "Features, help and the Mac app" to "功能、帮助和 Mac 应用",
    "Privacy Policy" to "隐私政策",
    "Nothing is collected" to "不收集任何数据",
    "Support" to "支持",
    "Questions and problems" to "问题与故障",
    "Developer" to "开发者",
    "Source code" to "源代码",
    "House Control is open source" to "House Control 是开源的",

    // Pairing with a computer
    "That is not a House Control pairing code." to "这不是 House Control 配对码。",
    "Whenever both are on the same Wi-Fi and the app is open, a plan saved on one reaches the other a moment later." to
        "只要两边在同一个 Wi-Fi 下且应用打开，在一边保存的户型图稍后就会到达另一边。",
    "On the computer" to "在电脑上",
    "Click the house with the right mouse button — in the menu bar on a Mac, in the taskbar's tray on a PC — and choose " +
        "**Pair Phone…** (**Pair iPhone…** in older versions). A code appears." to
        "右键点按房子图标——Mac 上在菜单栏中，PC 上在任务栏托盘中——选择 **Pair Phone…**（旧版本为 **Pair iPhone…**）。会出现一个二维码。",
    "The first time, macOS or Windows asks whether House Control may use your local network: allow it." to
        "第一次时，macOS 或 Windows 会询问是否允许 House Control 使用本地网络：请允许。",
    "Scan the code with this phone." to "用这台手机扫描二维码。",
    "Scan the code" to "扫描二维码",
    "Point at the code on the computer" to "对准电脑上的二维码",
    "Paste pairing link" to "粘贴配对链接",
    "Or press Copy Pairing Link on the computer, send it to this phone and paste it here. Nothing goes through a server: " +
        "the two talk over your Wi-Fi with a key only the code carries." to
        "或者在电脑上点「Copy Pairing Link」，把它发送到这台手机并粘贴到这里。任何数据都不经过服务器：" +
        "两者通过你的 Wi-Fi 用只有二维码携带的密钥通信。",

    // Which home to keep
    "Which home do you keep?" to "保留哪一个家？",
    "Keep this phone’s" to "保留这台手机的",

    // Home Assistant connection
    "Server" to "服务器",
    "Link devices to your plan" to "把设备关联到户型图",
    "Disconnect Home Assistant?" to "断开 Home Assistant？",
    "Its devices go back to being simulated, here and on your paired computer." to
        "它的设备将在本机和已配对的电脑上恢复为模拟设备。",
    "Connected on this phone or on your paired computer, it works on both: they share the connection over their encrypted link." to
        "无论在本机还是已配对的电脑上连接，两边都能使用：它们通过加密连接共享这一连接。",
    "On this Wi-Fi" to "当前 Wi-Fi 网络",
    "Looking for Home Assistant…" to "正在查找 Home Assistant…",
    "None found by itself. Type its address below." to "未自动找到。请在下方输入它的地址。",
    "Address" to "地址",
    "Long-lived access token" to "长期访问令牌",
    "Paste it here" to "粘贴到这里",
    "Where is the token?" to "令牌在哪里？",
    "In Home Assistant open your profile (your name at the bottom of the sidebar) → **Security**. " +
        "Under **Long-lived access tokens** tap **Create token**, name it “House Control” and copy it." to
        "在 Home Assistant 中打开你的个人资料（侧边栏底部的你的名字）→ **安全**。" +
        "在**长期访问令牌**下点按**创建令牌**，命名为“House Control”并复制它。",
    "The token stays on this phone, encrypted with a key that never leaves it, and goes to the computer you paired, over " +
        "your encrypted link. Lights, switches, climate devices and temperature sensors can then be linked to your plan." to
        "令牌保存在这台手机上，用一把永不离开手机的密钥加密，并通过加密连接发送到你配对的电脑。" +
        "之后就可以把灯、开关、空调设备和温度传感器关联到你的户型图。",

    // Philips Hue connection
    "Bridge" to "桥接器",
    "Disconnect the Hue Bridge?" to "断开 Hue Bridge？",
    "Its lamps go back to being simulated, here and on your paired computer." to
        "它的灯具将在本机和已配对的电脑上恢复为模拟设备。",
    "Looking for Hue Bridges…" to "正在查找 Hue Bridge…",
    "No bridge found by itself. Type its address below — the Hue app shows it under " +
        "Settings → My Hue System." to
        "未自动找到桥接器。请在下方输入它的地址——Hue 应用中在「设置 → 我的 Hue 系统」下可以看到。",
    "Or by address" to "或通过地址",
    "Bridge address" to "桥接器地址",
    "e.g. 192.168.1.20" to "例如 192.168.1.20",
    "No account needed: the bridge lets one app in when its button is pressed. The key it gives stays on this phone " +
        "and your paired computer." to
        "无需账号：按下桥接器的按钮后，它会允许一个应用接入。它给出的密钥保存在这台手机和你配对的电脑上。",
    "Press the round button on the bridge" to "按下桥接器上的圆形按钮",
    "Nobody pressed the button in time. Try again." to "没有及时按下按钮。请重试。",

    // Smart Life sign-in
    "The code expired before it was scanned. Show a new one." to "二维码在被扫描前已过期。请显示一个新的。",
    "Switch to Smart Life on this phone, tap the scanner on its Home tab and point it at the computer's screen. " +
        "The code stays there while you are away; come back here when you have confirmed." to
        "切换到这台手机上的 Smart Life，点按其「首页」标签上的扫一扫，对准电脑屏幕。" +
        "你离开期间二维码会留在那里；确认后回到这里。",
    "Scan it with Smart Life on this phone" to "用这台手机上的 Smart Life 扫描",
    "Save the code to the gallery (below)." to "把二维码保存到相册（见下方）。",
    "In Smart Life tap **+** → **Scan**, then the **album** icon, and pick the code." to
        "在 Smart Life 中点按 **+** → **扫一扫**，然后点按**相册**图标，选择该二维码。",
    "Confirm the login and come back here." to "确认登录，然后回到这里。",
    "Or show it on another screen: share it to a computer or tablet, or pair a Mac or PC and it appears there." to
        "或在另一块屏幕上显示：把它分享到电脑或平板，或配对 Mac 或 PC，它就会出现在那里。",
    "Smart Life sign-in code" to "Smart Life 登录二维码",
    "Waiting for you to confirm in Smart Life…" to "正在等待你在 Smart Life 中确认…",
    "Saved to the gallery" to "已保存到相册",
    "Save code to the gallery" to "保存二维码到相册",
    "House Control could not add the picture. Share the code instead." to
        "House Control 无法添加图片。请改为分享二维码。",
    "Share code" to "分享二维码",
    "Show on computer" to "在电脑上显示",
    "User Code" to "用户代码",
    "From the Smart Life app" to "来自 Smart Life 应用",
    "Filled in from your computer" to "已从你的电脑填入",
    "Show sign-in code" to "显示登录二维码",
    "Where is the User Code?" to "用户代码在哪里？",
    "In the Smart Life (or Tuya Smart) app: **Me → Settings → Account and Security**, at the " +
        "bottom of the list. No Tuya developer account is needed." to
        "在 Smart Life（或 Tuya Smart）应用中：**我的 → 设置 → 账号与安全**，在列表底部。无需涂鸦开发者账号。",
    "Smart Life is connected" to "Smart Life 已连接",
    "Now link the lamps and air conditioners of your plan to your devices: Settings → Devices, or in the editor." to
        "现在把户型图中的灯和空调关联到你的设备：设置 → 设备，或在编辑器中操作。",
    "1 device in your floor plan is now the real thing." to "你户型图中的 1 台设备现在是真实设备了。",

    // Devices screen and picker
    "Nothing connected yet" to "尚未连接任何平台",
    "Connect Smart Life, Home Assistant or Philips Hue in Settings first; their devices then appear here to choose from." to
        "先在设置中连接 Smart Life、Home Assistant 或 Philips Hue；它们的设备随后会出现在这里供选择。",
    "Connect Home Assistant or Philips Hue in Settings first; their devices then appear here to choose from." to
        "先在设置中连接 Home Assistant 或 Philips Hue；它们的设备随后会出现在这里供选择。",
    "Room temperature" to "室温",
    "room temperature" to "室温",
    "From the AC" to "来自空调",
    "From the air conditioner" to "来自空调",
    "This home has no lamps or air conditioners yet. Add your devices to a room, or draw them in the editor." to
        "这个家还没有灯或空调。把你的设备添加到房间里，或在编辑器中绘制它们。",
    "Add devices to a room" to "把设备添加到房间",
    "Linking a device turns this demo into your own home, saved on this phone." to
        "关联设备会把这个演示变成你自己的家，并保存在这台手机上。",
    "Changes are saved at once." to "更改会立即保存。",
    "None — simulated" to "无——模拟",
    "The AC's own reading, or a simulated one" to "空调自身的读数，或模拟读数",
    "Shown in the 3D view, controls nothing" to "只在 3D 视图中显示，不控制任何设备",
    "No temperature sensors on the connected platforms." to "已连接的平台上没有温度传感器。",
    "No air conditioners on the connected platforms." to "已连接的平台上没有空调。",
    "No lights or plugs on the connected platforms." to "已连接的平台上没有灯或插座。",
    "Add devices" to "添加设备",
    "New room…" to "新房间…",
    "Name of the room" to "房间名称",
    "Kitchen" to "厨房",
    "Every device of the connected platforms is in the plan already." to
        "已连接平台的每个设备都已经在户型图里了。",
    "They are spread over the room; drag them into place later in the editor." to
        "它们会分布在房间里；之后在编辑器中把它们拖到合适的位置。",

    // Device detail segments (platform vocabulary)
    "light" to "灯",
    "switch" to "开关",
    "climate" to "空调",
    "temperature sensor" to "温度传感器",
    "on/off" to "开/关",
    "ceiling lamp" to "吸顶灯",
    "table lamp" to "台灯",
    "floor lamp" to "落地灯",
    "pendant lamp" to "吊灯",
    "wall lamp" to "壁灯",
    "spot bulb" to "射灯泡",
    "candle bulb" to "蜡烛灯泡",
    "classic bulb" to "经典灯泡",
    "globe bulb" to "球形灯泡",
    "vintage bulb" to "复古灯泡",
    "string light" to "灯串",
    "plug" to "插座",
    "Hue light" to "Hue 灯",
    "Hue sensor" to "Hue 传感器",

    // Demo plan, room, scene and lamp names
    "Living room" to "客厅",
    "Bedroom" to "卧室",
    "Bathroom" to "浴室",
    "Dining room" to "餐厅",
    "Office" to "书房",
    "Hallway" to "走廊",
    "Balcony" to "阳台",
    "Bright" to "明亮",
    "Cozy" to "温馨",
    "Movie" to "电影",
    "Night" to "夜晚",
    "Morning" to "清晨",
    "Evening" to "傍晚",
    "Relax" to "放松",
    "Reading" to "阅读",
    "Light" to "灯",
    "AC" to "空调",
    "Ceiling light" to "吸顶灯",
    "Ceiling lamp" to "吸顶灯",
    "Table lamp" to "台灯",
    "Floor lamp" to "落地灯",
    "Desk lamp" to "台灯",
    "Pendant lamp" to "吊灯",
    "Wall lamp" to "壁灯",
    "Strip light" to "灯带",
    "Air conditioner" to "空调",

    // Banners from AppModel
    "Floor plan imported" to "户型图已导入",
    "Could not bring that home back" to "无法恢复那个家",
    "Could not create the home" to "无法创建这个家",
    "This file is not a floor plan." to "这个文件不是户型图。",
    "Could not save the floor plan" to "无法保存户型图",
    "Smart Life is not part of this build" to "此版本不包含 Smart Life",

    // Widgets
    "Open House Control once to show your home here." to "打开一次 House Control，即可在这里显示你的家。",
    "1 light on" to "1 盏灯亮着",

    // Errors that can surface in Problem/Banner/status
    "Paste a long-lived access token (your profile in Home Assistant → Security)." to
        "请粘贴长期访问令牌（在 Home Assistant 中打开你的个人资料 → 安全）。",
    "Enter the address of your Home Assistant, for example http://homeassistant.local:8123" to
        "请输入你的 Home Assistant 地址，例如 http://homeassistant.local:8123",
    "Connect Home Assistant first" to "请先连接 Home Assistant",
    "Home Assistant refused the token. Create a new long-lived access token and connect again." to
        "Home Assistant 拒绝了该令牌。请创建一个新的长期访问令牌并重新连接。",
    "Enter the bridge’s address" to "请输入桥接器的地址",
    "Hue has no air conditioners" to "Hue 没有空调",
    "the bridge refused the change" to "桥接器拒绝了该更改",
    "Pair a Hue Bridge first" to "请先配对 Hue Bridge",
    "The Hue Bridge no longer accepts this phone’s key. Pair it again." to
        "Hue Bridge 不再接受这台手机的密钥。请重新配对。",
    "Press the round button on the Hue Bridge." to "按下 Hue Bridge 上的圆形按钮。",
    "No certificate" to "无证书",
    "This is not the Hue Bridge that was paired." to "这不是已配对的 Hue Bridge。",
    "Not a server" to "不是服务器",
    "This file is not a House Control floor plan (no \"rooms\" list)." to
        "这个文件不是 House Control 户型图（没有 \"rooms\" 列表）。",
    "Link separate Smart Life ON and OFF commands for this IR light" to
        "请为这个红外灯分别关联 Smart Life 的开和关命令",
    "This IR light supports on/off only" to "这个红外灯只支持开关",
    "Connect Smart Life to use this IR switch" to "连接 Smart Life 以使用这个红外开关",
    "Refused" to "已拒绝",
    "Connect Smart Life first" to "请先连接 Smart Life",
    "Enter the User Code from the Smart Life app first." to "请先输入 Smart Life 应用中的用户代码。",
    "Tuya did not accept this User Code." to "涂鸦未接受这个用户代码。",
    "Smart Life did not run the linked IR command" to "Smart Life 未执行关联的红外命令",
    "Not signed in to Smart Life" to "未登录 Smart Life",
    "Smart Life request failed" to "Smart Life 请求失败",
    "Unexpected response from Tuya" to "来自涂鸦的意外响应",
    "Could not decode the response from Smart Life" to "无法解码来自 Smart Life 的响应",
    "Tuya did not return an access token" to "涂鸦未返回访问令牌",
    "Tuya credentials are not set" to "涂鸦凭据未设置",
    "Tuya request failed" to "涂鸦请求失败",
    "device is offline — Smart Life cannot reach it over Wi-Fi (code 2001)" to
        "设备离线——Smart Life 无法通过 Wi-Fi 访问它（代码 2001）",
    "this remote has no infrared code for that setting (Tuya code 2008)" to
        "这个遥控器没有该设置的红外码（涂鸦代码 2008）",
)

private val dictionaryLower: Map<String, String> =
    dictionary.entries.associate { it.key.lowercase() to it.value }

/** Keys as `bold()` hands them over: markers stripped, translation keeping its markers. */
private val strippedLower: Map<String, String> =
    dictionary.entries.filter { "**" in it.key }
        .associate { it.key.replace("**", "").lowercase() to it.value }

/**
 * material3 Text with [tr] applied. Shadows `androidx.compose.material3.Text` for every
 * file in this package; the parameters mirror material3's so existing calls compile as-is.
 */
@Composable
fun Text(
    text: String,
    modifier: Modifier = Modifier,
    color: Color = Color.Unspecified,
    fontSize: TextUnit = TextUnit.Unspecified,
    fontStyle: FontStyle? = null,
    fontWeight: FontWeight? = null,
    fontFamily: FontFamily? = null,
    letterSpacing: TextUnit = TextUnit.Unspecified,
    textDecoration: TextDecoration? = null,
    textAlign: TextAlign? = null,
    lineHeight: TextUnit = TextUnit.Unspecified,
    overflow: TextOverflow = TextOverflow.Clip,
    softWrap: Boolean = true,
    maxLines: Int = Int.MAX_VALUE,
    minLines: Int = 1,
    onTextLayout: ((TextLayoutResult) -> Unit)? = null,
    style: TextStyle = LocalTextStyle.current,
) {
    MaterialText(
        text = tr(text).replace("**", ""),
        modifier = modifier,
        color = color,
        fontSize = fontSize,
        fontStyle = fontStyle,
        fontWeight = fontWeight,
        fontFamily = fontFamily,
        letterSpacing = letterSpacing,
        textDecoration = textDecoration,
        textAlign = textAlign,
        lineHeight = lineHeight,
        overflow = overflow,
        softWrap = softWrap,
        maxLines = maxLines,
        minLines = minLines,
        onTextLayout = onTextLayout,
        style = style,
    )
}

/**
 * The AnnotatedString overload (the `bold()` help texts): translate the plain text and
 * rebuild **bold** segments; unchanged text passes through with its original spans.
 */
@Composable
fun Text(
    text: AnnotatedString,
    modifier: Modifier = Modifier,
    color: Color = Color.Unspecified,
    fontSize: TextUnit = TextUnit.Unspecified,
    fontStyle: FontStyle? = null,
    fontWeight: FontWeight? = null,
    fontFamily: FontFamily? = null,
    letterSpacing: TextUnit = TextUnit.Unspecified,
    textDecoration: TextDecoration? = null,
    textAlign: TextAlign? = null,
    lineHeight: TextUnit = TextUnit.Unspecified,
    overflow: TextOverflow = TextOverflow.Clip,
    softWrap: Boolean = true,
    maxLines: Int = Int.MAX_VALUE,
    minLines: Int = 1,
    onTextLayout: ((TextLayoutResult) -> Unit)? = null,
    style: TextStyle = LocalTextStyle.current,
) {
    val translated = tr(text.text)
    val shown = when {
        translated == text.text -> text
        "**" in translated -> buildAnnotatedString {
            translated.split("**").forEachIndexed { i, part ->
                if (i % 2 == 1) {
                    withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = Palette.text)) { append(part) }
                } else append(part)
            }
        }
        else -> AnnotatedString(translated)
    }
    MaterialText(
        text = shown,
        modifier = modifier,
        color = color,
        fontSize = fontSize,
        fontStyle = fontStyle,
        fontWeight = fontWeight,
        fontFamily = fontFamily,
        letterSpacing = letterSpacing,
        textDecoration = textDecoration,
        textAlign = textAlign,
        lineHeight = lineHeight,
        overflow = overflow,
        softWrap = softWrap,
        maxLines = maxLines,
        minLines = minLines,
        onTextLayout = onTextLayout ?: {},
        style = style,
    )
}
