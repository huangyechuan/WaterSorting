# Tasks
- [x] Task 1: 盘点 GameScene Templates 与现有对象池现状
  - [x] 确认 `GameScene.scene` 中 `Templates` 下的模板节点清单与用途
  - [x] 确认 `PoolManager` 节点当前挂载的脚本与已绑定的模板引用

- [x] Task 2: 实现 PoolManager 组件（对象池创建）
  - [x] 在 `onLoad()` 中基于模板节点创建对象池（使用 `common/Pool.ts`）
  - [x] 为每个池保存引用，确保 `destroy()` 时清理

- [x] Task 3: 实现 Spawn/UnSpawn API（逐类成对方法）
  - [x] 为每种模板实现 `spawnXxx()`：从池取出节点，设置默认激活
  - [x] 为每种模板实现 `unspawnXxx(node)`：`Tween.stopAllByTarget(node)` 后回收
  - [x] 明确 UnSpawn 对无效节点/空引用的容错策略（安全 return）

- [x] Task 4: 对接调用点与验证
  - [x] 更新业务代码中对旧对象池方法的调用到 `spawn/unspawn`（如需要）
  - [x] 确认编辑器诊断无新增错误
  - [x] 验证：Spawn 出来的节点可正常播放动画，UnSpawn 后动画停止且被回收

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 3
