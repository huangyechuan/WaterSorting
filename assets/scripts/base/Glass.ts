import { _decorator, Color, Component, Node, Sprite, tween, UIOpacity, UITransform } from 'cc';
import { WaterColor, WaterColors } from '../GameConstant';
import { GlassDataItem } from '../GameLevel';
import WaterSurface from './WaterSurface';

const { ccclass, property } = _decorator;

@ccclass('Glass')
export default class Glass extends Component {
    private static readonly MAX_LAYER_COUNT = 4;

    @property({ type: Node, tooltip: '瓶体碰撞节点（用于触摸检测）' })
    protected glassNode: Node;

    @property({ type: Node, tooltip: '水层节点容器（包含4层水柱节点）' })
    protected watersNode: Node;

    @property({ type: Node, tooltip: '满瓶节点（用于标记瓶子已完成/已密封）' })
    protected fullNode: Node;

    @property
    protected waterHeight = 40;

    @property
    public pickupHeight = 32;

    @property(Node)
    public shadowNode: Node;

    @property(WaterSurface)
    protected waterSurface: WaterSurface;

    /** 关卡数据（运行时逻辑会同步写回 layers/hidden 等字段） */
    public info: GlassDataItem = undefined;

    /** 当前瓶内水层（从下到上） */
    protected waterColors: WaterColor[] = [];

    public isPickedUp = false;

    /**
     * 初始化瓶子数据并刷新显示
     * @param info 玻璃瓶数据
     */
    public init(info: GlassDataItem) {
        this.fullNode.active = false;
        this.info = info;
        this.reset(info.layers as WaterColor[]);
        this.updateDisplayState();
    }

    /**
     * 重置瓶内水层，并同步刷新 4 个水柱节点显示
     * @param waterColors 新的水色数组（从下到上）
     */
    public reset(waterColors: WaterColor[]) {
        this.info.layers = waterColors;
        this.waterColors = waterColors;

        for (let i = 0; i < waterColors.length; i++) {
            this.setWaterLayer(i, waterColors[i]);
        }

        for (let i = waterColors.length; i < Glass.MAX_LAYER_COUNT; i++) {
            this.watersNode.children[i].active = false;
        }

        this.resetSurface();
    }

    /** 刷新水面材质/波纹效果 */
    public resetSurface() {
        this.waterSurface?.reset();
    }

    /**
     * 根据当前数据刷新瓶子视觉状态：
     * - 仅显示最上层水面
     * - 满瓶同色（密封）时显示满瓶节点
     * - 根据水位调整阴影透明度
     */
    public updateDisplayState() {
        this.showTopSurfaceOnly();
        this.updateFullNodeState();
        this.updateShadowOpacity();
    }

    /** 获取用于触摸检测的世界包围盒 */
    public getTouchBoundingBoxToWorld() {
        return this.glassNode.getComponent(UITransform).getBoundingBoxToWorld();
    }

    /** 放下瓶子（取消选中） */
    public putDown() {
        if (!this.isPickedUp) {
            return;
        }
        this.isPickedUp = false;
        tween(this.glassNode).to(0.17, { y: 0 }).start();
        tween(this.shadowNode).to(0.17, { x: 0, y: 0 }).start();
        this.resetSurface();
    }

    /** 抬起瓶子（选中） */
    public pickup() {
        if (this.isPickedUp) {
            return;
        }
        this.isPickedUp = true;
        tween(this.glassNode).to(0.17, { y: this.pickupHeight }).start();
        tween(this.shadowNode).to(0.17, { x: 17.3, y: 10 }).start();
        this.resetSurface();
    }

    /** 隐藏瓶子节点 */
    public hide() {
        this.node.active = false;
    }

    /** 显示瓶子节点；从隐藏切回显示时同步刷新水面 */
    public show() {
        const wasInactive = !this.node.active;
        this.node.active = true;
        if (wasInactive) {
            this.resetSurface();
        }
    }

    /** 获取顶层水色（空瓶时返回 WaterColor.None） */
    public get waterColorID(): WaterColor {
        const len = this.waterColors.length;
        if (len === 0) {
            return WaterColor.None;
        }
        return this.waterColors[len - 1];
    }

    /** 获取顶层水面的显示颜色（用于粒子/特效同步） */
    public get waterColor(): Color {
        const len = this.waterColors.length;
        if (len === 0) {
            return Color.WHITE;
        }
        return this.watersNode.children[len - 1].children[0].getComponent(Sprite).color;
    }

    /**
     * 倒出顶层水
     * @returns 被倒出的水色（空瓶返回 WaterColor.None）
     */
    public pourOutWater(): WaterColor {
        const water = this.waterColors.pop();
        if (water === undefined) {
            return WaterColor.None;
        }
        this.setWaterLayer(this.waterColors.length, WaterColor.None);
        this.resetSurface();
        return water;
    }

    /** 在瓶顶添加一层水并刷新显示 */
    public addIntoWater(color: WaterColor) {
        const index = this.waterColors.length;
        this.waterColors.push(color);
        this.setWaterLayer(index, color);
        this.resetSurface();
    }

    /** 是否所有水层均处于“隐藏”状态 */
    public isAllHide() {
        if (this.info.hidden <= 0) {
            return false;
        }
        return this.info.hidden === this.waterColors.length;
    }

    /** 显示一层被隐藏的水（从顶部开始逐层解锁） */
    public showHide() {
        if (this.info.hidden <= 0) {
            return;
        }
        this.info.hidden--;
        this.setWaterLayer(this.info.hidden, this.waterColors[this.info.hidden], true);
        this.updateDisplayState();
    }

    /** 判断是否达到密封状态（4 层同色水） */
    public isSealed() {
        if (this.waterColors.length < Glass.MAX_LAYER_COUNT) {
            return false;
        }
        const c = this.waterColors[0];
        return this.waterColors[1] === c && this.waterColors[2] === c && this.waterColors[3] === c;
    }

    /** 根据密封状态显示/隐藏满瓶节点 */
    protected updateFullNodeState() {
        if (!this.fullNode?.isValid) {
            return;
        }
        this.fullNode.active = this.isSealed();
    }

    public get isFull() {
        return this.waterColors.length === Glass.MAX_LAYER_COUNT;
    }

    public get isEmpty() {
        return this.waterColors.length === 0;
    }

    /** 随机打乱瓶内水层（用于调试/演示） */
    public randExchangeColors() {
        this.waterColors.sort(() => Math.random() - 0.5);
        this.reset(this.waterColors);
    }

    public toString() {
        return JSON.stringify({ waters: this.waterColors });
    }

    /** 仅显示最上层的水面节点（隐藏其余层水面） */
    protected showTopSurfaceOnly() {
        const topIndex = this.waterColors.length - 1;
        for (let i = 0; i < topIndex; i++) {
            this.watersNode.children[i].children[0].active = false;
        }
        if (topIndex >= 0) {
            this.watersNode.children[topIndex].children[0].active = true;
        }
    }

    /** 根据水位调整阴影透明度 */
    private updateShadowOpacity() {
        if (!this.shadowNode?.isValid) {
            return;
        }
        const uiOpacity = this.shadowNode.getComponent(UIOpacity);
        if (!uiOpacity) {
            return;
        }
        const opacityLevels = [64, 80, 96, 112, 128];
        uiOpacity.opacity = opacityLevels[this.waterColors.length];
    }

    /**
     * 设置指定层水柱的颜色与显示
     * @param index 层级（0-3，从下到上）
     * @param waterColor 目标水色
     * @param useTween 是否使用 tween 渐变（用于隐藏层解锁）
     */
    protected setWaterLayer(index: number, waterColor: WaterColor, useTween = false) {
        const waterNode = this.watersNode.children[index];
        if (!waterNode) {
            return;
        }

        if (waterColor === WaterColor.None) {
            waterNode.active = false;
            return;
        }

        waterNode.active = true;
        waterNode.children[0].active = false;

        const waterSprite = waterNode.getComponent(Sprite);
        const surfaceSprite = waterNode.children[0].getComponent(Sprite);

        const baseColor = new Color(WaterColors[waterColor].base);
        const surfaceColor = new Color(WaterColors[waterColor].surface);

        if (useTween) {
            tween(waterSprite).to(0.3, { color: baseColor }).start();
            tween(surfaceSprite).to(0.3, { color: surfaceColor }).start();
        } else {
            waterSprite.color = baseColor;
            surfaceSprite.color = surfaceColor;
        }
    }
}
