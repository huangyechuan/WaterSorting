# 粒子播放组件 Spec

## Why
项目内存在多处 2D 粒子特效（如爆炸、闪光等），业务侧需要一个统一、简单的播放控制接口（`play/stop`），并且在播放结束后能够可靠触发回调，用于回收节点/触发后续逻辑。

## What Changes
- 实现/完善一个粒子播放组件（Cocos Creator Component），对外提供：
  - `play(complete?: () => void)`
  - `stop()`
- `play()` 在启动粒子后，按 `duration + life + lifeVar` 计算播放时长，并在到时后触发 `complete` 回调。
- `stop()` 能立即停止粒子播放并隐藏节点，同时取消尚未触发的 `complete` 回调（避免已停止仍回调）。

## Impact
- Affected specs: 特效播放与回收的统一控制、回调时序保障
- Affected code:
  - 新增粒子播放组件脚本
  - 依赖粒子特效播放回收的业务脚本（如存在调用点，需要按新/改造后的 API 对接）

## ADDED Requirements
### Requirement: play/stop API
系统 SHALL 提供粒子播放组件，至少暴露 `play(complete?)` 与 `stop()` 方法。

#### Scenario: Play without callback
- **GIVEN** 节点上存在粒子播放组件且已绑定 `ParticleSystem2D`
- **WHEN** 调用 `play()` 且不传入 `complete`
- **THEN** 粒子开始播放且不会抛异常

#### Scenario: Play with completion callback
- **GIVEN** 节点上存在粒子播放组件且已绑定 `ParticleSystem2D`
- **WHEN** 调用 `play(complete)`
- **THEN** 组件在 `duration + life + lifeVar` 秒后调用 `complete` 一次

#### Scenario: Stop cancels completion callback
- **GIVEN** 已调用 `play(complete)` 且尚未到达播放结束时刻
- **WHEN** 在结束前调用 `stop()`
- **THEN** 粒子停止并隐藏节点，且 `complete` 不会被调用

#### Scenario: Re-play resets completion callback
- **GIVEN** 已调用 `play(completeA)` 且尚未结束
- **WHEN** 再次调用 `play(completeB)`
- **THEN** 最终仅允许 `completeB` 被调用一次（`completeA` 不应再触发）

### Requirement: 播放时长计算
系统 SHALL 以 `ParticleSystem2D.duration + ParticleSystem2D.life + ParticleSystem2D.lifeVar` 作为本次播放完成时刻的延时依据。

#### Scenario: Duration computation
- **GIVEN** `duration/life/lifeVar` 均为已知值
- **WHEN** 调用 `play(complete)`
- **THEN** `complete` 在三者求和后的时间点触发

## MODIFIED Requirements
无

## REMOVED Requirements
无
