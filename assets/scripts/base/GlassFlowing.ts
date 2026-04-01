import { _decorator, Color, Node, Sprite, tween, UITransform } from 'cc';
import Utils from '../common/Utils';
import { WaterColor, WaterColors } from '../GameConstant';
import Glass from './Glass';

const { ccclass, property } = _decorator;

@ccclass('GlassFlowing')
export default class GlassFlowing extends Glass {
    private static readonly FLOW_DURATION = 0.333;
    private static readonly WATER_HEIGHT_MIN = 46;
    private static readonly FLOW_HEIGHT_BASE = 350;

    @property(Node)
    public flowingNode: Node;

    /**
     * 播放新增一层水的上升动画，并同步调整水流高度
     * @param index 新增的水层索引（从 0 开始，从下到上）
     */
    protected async playWaterUpAnim(index: number) {
        const waterNode = this.watersNode.children[index];
        const waterTransform = waterNode.getComponent(UITransform);

        const targetHeight = waterTransform.height;
        waterTransform.height = GlassFlowing.WATER_HEIGHT_MIN;

        const flowingTf = this.flowingNode.getComponent(UITransform);
        tween(flowingTf).by(GlassFlowing.FLOW_DURATION, { height: -this.waterHeight }).start();

        return Utils.waitForTweenComplete(
            tween(waterTransform).to(GlassFlowing.FLOW_DURATION, { height: targetHeight })
        );
    }

    /**
     * 倒水过程中播放“接水”动画：
     * - 打开水流节点
     * - 将水层立即加入数据
     * - 播放水层上升动画
     */
    public play(color: WaterColor) {
        const flowingSprite = this.flowingNode.getComponent(Sprite);
        flowingSprite.color = Color.WHITE.fromHEX(WaterColors[color].base);

        const startIdx = this.waterColors.length;

        const flowingTransform = this.flowingNode.getComponent(UITransform);
        flowingTransform.height = GlassFlowing.FLOW_HEIGHT_BASE - this.waterHeight * startIdx;

        this.fullNode.active = false;
        this.flowingNode.active = true;

        this.addIntoWater(color);
        this.playWaterUpAnim(startIdx);
    }

    /** 接水结束：关闭水流，若已密封则显示满瓶节点 */
    public async complete() {
        this.flowingNode.active = false;
        if (this.isSealed()) {
            this.playShowFullNodeAnim();
        }
    }

    /** 密封动画（当前为立即显示满瓶节点，预留扩展） */
    public playShowFullNodeAnim() {
        this.fullNode.active = true;
    }
}
