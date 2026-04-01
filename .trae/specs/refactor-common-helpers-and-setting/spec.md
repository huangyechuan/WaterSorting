# common 工具重构（ResLoader / Utils / Setting）Spec

## Why
当前 `common` 目录下的若干工具类方法命名偏泛（如 `cloneObj`、`loadJson`、`getItem`），对调用者不够直观，且缺少注释说明边界与副作用；另外 `LocalStorage` 的职责更接近“设置/存档”读取，期望统一更明确的命名。

## What Changes
- 重构以下文件的方法命名与类型，并补充清晰的 JSDoc 注释：
  - `assets/scripts/common/ResLoader.ts`
  - `assets/scripts/common/Utils.ts`
- 将 `assets/scripts/common/LocalStorage.ts` 重命名为 `assets/scripts/common/Setting.ts`（包含脚本文件名与类名）
  - 同时重命名对应 `.meta` 文件，保持 UUID 关联不丢失
  - 更新全工程 import 路径与调用点
- **BREAKING**：原 `./common/LocalStorage` 的 import 路径将失效，需迁移为 `./common/Setting`

## Impact
- Affected specs: 通用工具（资源加载、对象拷贝、Tween 等待、本地设置读写）
- Affected code:
  - `assets/scripts/common/ResLoader.ts`
  - `assets/scripts/common/Utils.ts`
  - `assets/scripts/common/LocalStorage.ts` → `assets/scripts/common/Setting.ts`
  - 所有引用上述模块/方法的脚本

## ADDED Requirements
### Requirement: 直观命名与注释
系统 SHALL 为以上三个工具模块提供直观的命名与注释，至少覆盖：
- 方法的语义（做什么）
- 参数含义（尤其是默认值与可选参数）
- 返回值含义
- 边界行为（空值、异常、是否修改入参）

#### Scenario: Success case
- **WHEN** 调用重命名后的 API
- **THEN** 通过方法名即可判断其核心意图，且 IDE 悬浮注释能解释关键边界与副作用

## MODIFIED Requirements
### Requirement: ResLoader（Bundle JSON 加载）
系统 SHALL 保持按 bundle + path 加载 JSON 的能力，并满足：
- 加载失败时 Promise reject（保留错误信息，不泄露敏感内容）
- 成功时 resolve 为 JSON 数据对象

### Requirement: Utils（通用工具）
系统 SHALL 保持深拷贝与 Tween 等待能力，并满足：
- 深拷贝对数组与普通对象可用
- 等待 Tween 的方法返回 `Promise<void>` 并在 Tween 完成时 resolve

### Requirement: Setting（本地设置读写）
系统 SHALL 提供对 `sys.localStorage` 的安全封装，并满足：
- 读取 string 支持 defaultValue
- 写入 string 遇到 `null/undefined` 时写入空字符串（保持现有行为）
- 读取 JSON 解析失败时返回 defaultValue（不抛异常）
- 写入 JSON 自动序列化为 string

## REMOVED Requirements
无

## Migration
- `import LocalStorage from './common/LocalStorage'` → `import Setting from './common/Setting'`
- 调用点按重命名后的方法名批量替换（详见 tasks.md 中的映射与更新步骤）

