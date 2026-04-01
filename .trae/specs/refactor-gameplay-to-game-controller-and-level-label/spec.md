# GameController 与关卡显示 Spec

## Why
当前入口脚本命名为 Gameplay，不利于表达其“全局流程控制”的职责；同时缺少明确的关卡文本提示，玩家不易感知进度。

## What Changes
- 将 `assets/scripts/Gameplay.ts` 重构为 `assets/scripts/GameController.ts`，并将类名从 `Gameplay` 调整为 `GameController` **BREAKING**
- 在关卡初始化/加载完成时，从场景节点路径 `UI/LabelLevel` 获取 `Label` 组件并显示当前关卡序号（1-based）
- 修复关卡文本不更新/不显示：Label 查找与刷新逻辑应稳定可靠 **BREAKING**

## Impact
- Affected specs: 启动流程、关卡加载、UI 文本展示
- Affected code:
  - `assets/scripts/Gameplay.ts` → `assets/scripts/GameController.ts`
  - 任何导入/引用 `Gameplay` 的脚本
  - 场景/预制体对 `@ccclass('Gameplay')` 的序列化引用（需要保证重命名不丢引用）

## ADDED Requirements
### Requirement: 显示当前关卡文本
系统 SHALL 在关卡初始化完成后，显示当前第几关的文本提示。

#### Scenario: Success case
- **GIVEN** 场景中存在节点路径 `UI/LabelLevel`，且该节点挂载 `Label` 组件
- **WHEN** 关卡加载完成并开始游戏（关卡数据已应用到场景）
- **THEN** `LabelLevel` 显示当前关卡序号
- **AND** 显示内容为 1-based（即关卡索引为 0 时显示第 1 关）

#### Notes
- 文本格式由实现侧统一（例如：`第{n}关`），但 SHALL 清晰表达“当前关卡编号”
- 若找不到节点或 `Label` 组件，SHALL 不抛异常（保持启动流程可继续）

## MODIFIED Requirements
### Requirement: 入口控制器命名与文件组织
系统 SHALL 将入口控制脚本命名为 `GameController`，并保证场景/预制体引用在重构后仍然有效。

#### Scenario: Refactor safety
- **WHEN** 重命名脚本文件与 `@ccclass` 名称
- **THEN** 原场景/预制体中已绑定的组件引用不应丢失
- **AND** 工程内所有 TypeScript 引用路径与类型引用均被更新

### Requirement: 关卡文本稳定更新
系统 SHALL 确保关卡文本在关卡变更后稳定更新。

#### Scenario: Level label updates
- **GIVEN** 场景 UI 可能位于 `Canvas/UI/LabelLevel` 或 `UI/LabelLevel`
- **WHEN** 关卡索引发生变化（如自动下一关、手动切关）并完成关卡加载
- **THEN** 关卡文本应更新为新的关卡编号（1-based）

## REMOVED Requirements
无
