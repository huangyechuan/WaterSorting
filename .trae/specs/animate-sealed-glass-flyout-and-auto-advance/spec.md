# 满瓶飞出与自动下一关 Spec

## Why
当前关卡完成后缺少“收尾反馈”和“自动推进”，玩家需要手动切关。新增满瓶飞出与自动切关可提升节奏与爽感。

## What Changes
- 满瓶（密封）后播放满水特效完成时，瓶子向屏幕上方飞出并回收
- 当场景中只剩空瓶时，自动切到下一关并刷新关卡 **BREAKING**（若现有逻辑每次重开会重置关卡索引，需要调整）
- 满瓶结算不阻塞倒水动画：倒水动画瓶子应正常飞回原位，不应在空中等待 **BREAKING**

## Impact
- Affected specs: 关卡结算与推进、瓶子生命周期、特效播放时序
- Affected code:
  - `assets/scripts/GlassManager.ts`（倒水完成后的结算与回收）
  - `assets/scripts/common/GameHelper.ts`（满水特效“播放完成”信号）
  - `assets/scripts/Gameplay.ts`（监听结算事件并切关）
  - `assets/scripts/PoolManager.ts`（回收瓶子实例，若需要补齐接口）

## ADDED Requirements
### Requirement: 满瓶飞出回收
系统 SHALL 在某个玻璃瓶达到“密封状态”并且满水特效播放完成后，使该玻璃瓶执行飞出动画并回收到对象池。

#### Scenario: Success case
- **WHEN** 发生一次有效倒水，且目标瓶子在接水完成后处于密封状态（4 层同色）
- **THEN** 系统播放一次满水特效（颜色与瓶内水面一致）
- **AND THEN** 在满水特效播放完成后，目标瓶子向屏幕上方飞出
- **AND** 飞行动画持续 0.5 秒
- **AND** 当瓶子在 Y 方向飞出屏幕上方 1000 像素后，系统将该瓶子回收到对象池，并从交互列表中移除

#### Notes
- “飞出屏幕”以世界坐标/节点坐标的 Y 增量为准：从起始位置 `+1000`（不依赖真实屏幕高度，确保固定视觉距离）
- 飞出期间该瓶子 SHALL 不再参与触摸命中与倒水逻辑

### Requirement: 空瓶判定与自动下一关
系统 SHALL 在场景中只剩空瓶时自动切换到下一关。

#### Scenario: Success case
- **WHEN** 任意一次瓶子回收后（包括满瓶飞出回收）触发结算检查
- **IF** 当前场景中的所有剩余瓶子均为空瓶（无水层）
- **THEN** 系统触发“关卡清空”事件
- **AND THEN** 游戏自动切到下一关并加载新关卡

## MODIFIED Requirements
### Requirement: 满瓶结算不阻塞倒水动画
为保证动作连贯性，满瓶结算（满水特效与目标瓶子飞出）SHALL 不阻塞“倒水动画瓶子回位”的流程。

#### Scenario: Pour animation continues
- **WHEN** 倒水动画触发完成事件（completePour）
- **THEN** 倒水动画瓶子立即开始回位（putDownBack），并按既有流程回收倒水动画实例、恢复源瓶子显示
- **AND** 目标瓶子的满水特效与飞出回收可并行执行，但不得延迟倒水动画回位

### Requirement: 关卡重载不重置关卡索引
为支持“自动下一关”，关卡重载逻辑 SHALL 不重置当前关卡索引。

#### Scenario: Auto-advance
- **WHEN** 收到“关卡清空”事件
- **THEN** 系统先递增关卡索引（下一关）
- **AND** 重新加载关卡数据并刷新场景
- **AND** 不应将关卡索引重置回默认值

## REMOVED Requirements
无
