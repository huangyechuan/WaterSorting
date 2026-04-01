# Tasks
- [ ] Task 1: 盘点现有 FullSealed 播放与对象池接口
  - [ ] 确认 `PoolManager` 的 FullSealed 获取/回收 API
  - [ ] 确认当前 FullSealed 播放逻辑（颜色设置、回收时机）

- [ ] Task 2: 实现工具类 GameHelper
  - [ ] 新增 `assets/scripts/common/GameHelper.ts`
  - [ ] 实现 `GameHelper.showFullSeled(glass: Glass)`
  - [ ] 明确容错边界：glass 无效、取不到效果实例时的行为

- [ ] Task 3: 对接调用点（可选但推荐）
  - [ ] 将 `VwEffect.showFullSeled()` 逻辑委托到 `GameHelper.showFullSeled(glass)`

- [ ] Task 4: 验证
  - [ ] 编辑器诊断无新增错误
  - [ ] 验证 FullSealed 效果可播放且会自动回收

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 2

