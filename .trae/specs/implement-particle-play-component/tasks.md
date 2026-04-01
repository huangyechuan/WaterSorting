# Tasks
- [ ] Task 1: 盘点现有粒子播放实现与调用点
  - [ ] 确认项目内是否已存在粒子播放组件
  - [ ] 搜索业务侧对粒子播放/回收的使用方式（是否依赖播放完成回调）

- [ ] Task 2: 实现/完善粒子播放组件
  - [ ] 提供 `play(complete?)`：启动粒子并按 `duration + life + lifeVar` 调度回调
  - [ ] 回调容错：不传 `complete` 不抛异常
  - [ ] 回调幂等：重复 `play()` 时取消上一次未触发回调，仅保留最后一次
  - [ ] 提供 `stop()`：停止粒子、隐藏节点、取消未触发回调

- [ ] Task 3: 对接调用点与验证
  - [ ] 若存在调用点，按统一 API 对接（可选：在回收逻辑处使用 `play(() => recycle)`）
  - [ ] 确认编辑器诊断无新增错误
  - [ ] 运行验证：`play` 能正常播放、到时回调；`stop` 能取消回调且立即停止

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
