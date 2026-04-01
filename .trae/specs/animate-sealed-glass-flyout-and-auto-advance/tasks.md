# Tasks
- [x] Task 1: 为满水特效提供“播放完成”信号
  - [x] 调整 `GameHelper.showFullSeled(...)`：可通过 Promise 或回调暴露“播放完成”时机
  - [x] 保持现有容错行为（glass 无效/取不到对象池实例不抛异常）

- [x] Task 2: 实现满瓶飞出动画与回收
  - [x] 在 `GlassManager` 的倒水完成分支中：当目标瓶子密封时，等待满水特效完成
  - [x] 对目标瓶子执行向上飞出的 tween：持续 0.5 秒，Y 方向位移 +1000
  - [x] 飞出完成后：从交互列表移除并回收到对象池

- [x] Task 3: 空瓶判定与“关卡清空”事件
  - [x] 在每次瓶子回收后执行检查：剩余瓶子是否全为空瓶
  - [x] 全为空瓶时，通过 `GlassManager.node.emit(...)`（或等价方式）触发“关卡清空”事件

- [x] Task 4: 自动切到下一关
  - [x] `Gameplay` 监听“关卡清空”事件
  - [x] 触发下一关：递增关卡索引并重载关卡
  - [x] 调整重载逻辑：不重置关卡索引（如需，拆分“重置计时/步数”和“重载关卡”职责）

- [x] Task 5: 验证与清理
  - [x] 工程内无旧逻辑残留（例如旧的调用时序导致重复回收）
  - [x] TypeScript Diagnostics 为 0

- [x] Task 6: 满瓶结算不阻塞倒水动画回位
  - [x] 调整 `GlassManager`：在 completePour 后立即触发倒水动画回位与回收，不等待满水特效/飞出
  - [x] 验证密封场景下倒水动画瓶子不会在空中等待，动作连贯

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 3
- Task 6 depends on Task 2
