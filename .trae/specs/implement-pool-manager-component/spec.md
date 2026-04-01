# PoolManager 组件 Spec

## Why
当前项目存在多类临时节点（玻璃瓶、倒水动画、水流/特效等），需要统一使用对象池复用以减少频繁 instantiate/destroy 带来的性能开销；同时希望以 `GameScene` 的 `Templates` 下模板节点为来源，在同一个组件内集中创建对象池，并提供直观的 Spawn/UnSpawn API（回收时统一停止 Tween）。

## What Changes
- 在现有项目中实现一个 `PoolManager` 组件（Cocos Creator Component）：
  - 以 `GameScene` 的 `Templates` 下模板节点为来源分别创建对象池（基于 [Pool.ts](file:///d:/CocosWorkspace/WaterSorting/assets/scripts/common/Pool.ts)）
  - 在 `onLoad()` 生命周期中完成对象池初始化
  - 为每一种模板分别提供对应的 `SpawnXxx()` / `UnSpawnXxx()` 方法
    - `UnSpawnXxx()` 必须调用 `Tween.stopAllByTarget(node)` 停止动画后再回收到对象池
- 组件对外暴露的接口命名清晰，能在业务代码中直接使用（例如 `spawnGlass()` / `unspawnGlass()`）。

## Impact
- Affected specs: 对象池、动画节点回收策略
- Affected code:
  - PoolManager 组件脚本（实现/改造）
  - 依赖该组件的业务脚本（如 `VwFunland` / `VwEffect` 等）在需要时对接 Spawn/UnSpawn
  - `GameScene.scene` 中 `PoolManager` 节点的组件挂载与属性绑定（如需调整）

## ADDED Requirements
### Requirement: PoolManager 初始化
系统 SHALL 在 `PoolManager.onLoad()` 中为 `Templates` 下的每种模板节点创建一个对应的 `Pool` 实例，并可在运行期重复 Spawn/UnSpawn。

#### Scenario: Success case
- **WHEN** 进入 `GameScene`
- **THEN** `PoolManager` 在 `onLoad()` 中完成全部对象池的创建，且不会抛异常

### Requirement: Spawn / UnSpawn 行为
系统 SHALL 为每一种模板节点提供成对的 Spawn/UnSpawn 方法，并满足：
- Spawn：从对应对象池获取节点，默认激活；可由调用者设置父节点/位置
- UnSpawn：在回收前调用 `Tween.stopAllByTarget(targetNode)`，再将节点回收到对象池（节点应被隐藏并脱离父节点）

#### Scenario: Tween stopped on recycle
- **WHEN** 对正在播放 Tween 的节点调用 `UnSpawnXxx(node)`
- **THEN** 节点相关 Tween 被停止，且节点进入对象池，不再在场景中可见

## MODIFIED Requirements
无

## REMOVED Requirements
无

