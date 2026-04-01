# Tasks
- [x] Task 1: 盘点与重命名入口脚本
  - [x] 扫描工程内对 `Gameplay` / `assets/scripts/Gameplay.ts` 的引用（TS import 与资源序列化）
  - [x] 将文件重命名为 `assets/scripts/GameController.ts` 并保持 `.meta/uuid` 一致（避免场景引用丢失）
  - [x] 类名与装饰器重命名：`Gameplay` → `GameController`，`@ccclass('Gameplay')` → `@ccclass('GameController')`
  - [x] 更新所有 import 与类型引用到新文件/新类名

- [x] Task 2: 实现关卡文本显示
  - [x] 在 `GameController` 中通过路径 `UI/LabelLevel` 获取 `Label` 组件（例如使用运行时查找）
  - [x] 在关卡加载完成后刷新 UI 文本：显示当前第几关（1-based）
  - [x] 节点或组件缺失时不抛异常（保持游戏流程可继续）

- [x] Task 3: 验证与清理
  - [x] 工程内无 `Gameplay` 残留引用（文件名、类名、ccclass 名称、import 路径）
  - [x] TypeScript Diagnostics 为 0

- [x] Task 4: 修复关卡文本不更新
  - [x] 调整 `GameController`：当找不到 `UI/LabelLevel` 时应尝试 `Canvas/UI/LabelLevel` 等兼容路径，并在每次关卡加载后刷新
  - [x] 验证自动下一关与手动切关都会更新文本

# Task Dependencies
- Task 2 depends on Task 1
