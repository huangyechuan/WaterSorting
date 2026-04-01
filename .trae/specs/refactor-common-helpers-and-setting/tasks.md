# Tasks
- [x] Task 1: 盘点现状与迁移映射
  - [x] 检索 `ResLoader / Utils / LocalStorage` 的引用点与调用方式
  - [x] 确认方法改名映射（含返回值/边界行为保持不变的约束）

- [x] Task 2: 重构 Utils.ts
  - [x] `cloneObj` → `deepClone`（保持数组/对象深拷贝语义）
  - [x] `waitForTween` → `waitTween` 或 `waitForTweenComplete`（返回 `Promise<void>`）
  - [x] 为 public 方法补齐 JSDoc 与更明确的参数类型

- [x] Task 3: 重构 ResLoader.ts
  - [x] `loadJson` → `loadJsonFromBundle`（或等价直观命名）
  - [x] 为 Promise 的 resolve/reject 行为补齐注释与类型
  - [x] 保持错误处理不输出冗余日志或敏感信息

- [x] Task 4: LocalStorage → Setting（含脚本名）
  - [x] 重命名 `LocalStorage.ts` → `Setting.ts`，并同步重命名 `.meta`，保持 uuid 不变
  - [x] 类名 `LocalStorage` → `Setting`
  - [x] 方法改名：`getItem/setItem/getJson/setJson` → 更直观命名（如 `getString/setString/getJson/setJson`）
  - [x] 为 public 方法补齐 JSDoc，并保持原有 defaultValue 与容错逻辑

- [x] Task 5: 更新引用与验证
  - [x] 批量更新 import 路径与方法名调用点
  - [x] 确认编辑器诊断无新增错误
  - [x] 如项目具备命令行 TS 校验能力：运行一次 typecheck（可选）

# Task Dependencies
- Task 2/3/4 depends on Task 1
- Task 5 depends on Task 2/3/4
