# GameHelper（FullSealed 效果播放）Spec

## Why
- 当前 FullSealed 粒子效果的播放逻辑存在于 `VwEffect.showFullSeled()` 中，属于通用“取对象池 → 设置颜色 → 播放 → 回收”的流程
- 期望将该流程收敛到统一工具类，减少重复调用逻辑，并让业务侧只关心“对某个 Glass 播放 FullSealed 效果”

## What Changes
- 新增工具类 `assets/scripts/common/GameHelper.ts`
  - 提供静态方法 `showFullSeled(glass: Glass): void`
  - 内部从对象池获取 FullSealed 效果，设置粒子颜色，播放完成后回收
- 可选改动（推荐）：将 `assets/scripts/VwEffect.ts` 的 `showFullSeled()` 实现改为委托 `GameHelper.showFullSeled(glass)`

## Impact
- Affected specs: 特效播放、对象池回收链路
- Affected code:
  - 新增：`assets/scripts/common/GameHelper.ts`
  - 可选修改：`assets/scripts/VwEffect.ts`

## ADDED Requirements
### Requirement: GameHelper.showFullSeled(glass)
系统 SHALL 提供 `GameHelper.showFullSeled(glass: Glass)`，并满足：
- 从对象池获取 FullSealed 效果实例（基于 `PoolManager` 提供的 FullSealed 对象池接口）
- 粒子效果颜色与 `glass.waterColor` 保持一致
- 播放完成后将效果节点回收至对象池（不遗留活动节点与调度回调）
- 对以下情况具备容错策略：`glass` 或 `glass.node` 无效、对象池取不到效果实例

#### Scenario: 基本成功流程
- **GIVEN** `PoolManager` 已初始化且 FullSealed 对象池可用
- **AND** `glass` 有效且具备 `waterColor`
- **WHEN** 调用 `GameHelper.showFullSeled(glass)`
- **THEN** 能在目标位置播放 FullSealed 效果
- **AND** 播放结束后效果节点被回收

#### Scenario: 对象池取不到效果
- **GIVEN** FullSealed 对象池暂时无法返回实例
- **WHEN** 调用 `GameHelper.showFullSeled(glass)`
- **THEN** 不抛异常且不影响后续流程

#### Scenario: glass 无效
- **GIVEN** `glass` 为 null/undefined，或 `glass.node` 非法/已销毁
- **WHEN** 调用 `GameHelper.showFullSeled(glass)`
- **THEN** 不抛异常且不产生任何效果节点副作用

## MODIFIED Requirements
无

## REMOVED Requirements
无

