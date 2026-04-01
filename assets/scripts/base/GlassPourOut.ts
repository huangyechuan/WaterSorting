import { _decorator, Animation, AnimationClip, Color, math, Sprite, tween, UIOpacity, v3, Vec3 } from 'cc';
import { WaterColor, WaterColors } from '../GameConstant';
import Utils from '../common/Utils';
import { GlassDataItem } from '../GameLevel';
import Glass from './Glass';

const { ccclass, property } = _decorator;

type PourEvent = 'startPour' | 'completePour';

@ccclass('GlassPourOut')
export default class GlassPourOut extends Glass {
    private static readonly MOVE_TO_DURATION = 0.666;
    private static readonly BACK_SPEED = [0, 6, 5, 4, 3];

    @property(Animation)
    protected anim: Animation;

    @property([Sprite])
    protected flowingSprites: Sprite[] = [];

    /** 倒水起始层索引（从 0 开始） */
    protected startColumnIndex = 0;

    /** 动画回调：由动画事件驱动触发（startPour / completePour） */
    private _eventCallbacks: Partial<Record<PourEvent, (layerIdx: number, color: WaterColor) => void>> = {};

    protected isPourOutCompleted = false;

    /** 玻璃瓶原始位置缓存（用于回弹） */
    protected oriPosition: math.Vec3;

    public init(info: GlassDataItem): void {
        super.init(info);
        this.flowingSprites.forEach(sprite => {
            sprite.node.active = false;
        });
    }

    /**
     * 注册倒水事件回调（链式调用）
     * - startPour：每层开始倒出时触发（携带层索引与颜色）
     * - completePour：倒水完成时触发
     */
    public on(event: PourEvent, callback: (layerIdx: number, color: WaterColor) => void): this {
        this._eventCallbacks[event] = callback;
        return this;
    }

    /**
     * 拿起并移动玻璃瓶到目标位置
     * @param from 起始世界坐标
     * @param to 目标世界坐标
     */
    public pickUpMoveTo(from: math.Vec3, to: Readonly<Vec3>) {
        this.oriPosition = from.clone();
        if (this.node.scale.x < 0) {
            this.oriPosition.x -= 17.244 * 2;
        }

        this.node.worldPosition = from;
        tween(this.node).to(GlassPourOut.MOVE_TO_DURATION, { worldPosition: to }).start();

        if (this.shadowNode) {
            this.shadowNode.position = v3(0, 0, 0);
            tween(this.shadowNode).to(0.3, { x: 380 * this.node.scale.x, y: 22 }).start();

            const uiOpacity = this.shadowNode.getComponent(UIOpacity);
            if (uiOpacity) {
                tween(uiOpacity).to(0.3, { opacity: 0 }).start();
            }
        }
    }

    /** 放回玻璃瓶到原始位置 */
    public putDownBack() {
        const layerID = this.startColumnIndex + 1;
        const speed = GlassPourOut.BACK_SPEED[layerID];
        const duration = (GlassPourOut.MOVE_TO_DURATION + (5 - layerID) * 0.333) / speed;
        return Utils.waitForTweenComplete(tween(this.node).to(duration, { worldPosition: this.oriPosition }));
    }

    /**
     * 动画事件：倒水开始
     * 注意：该方法名通常被 Animation Clip 事件直接调用
     */
    protected pourOutStart(layerIdx: number) {
        if (this.isPourOutCompleted) {
            return;
        }
        if (layerIdx < this.startColumnIndex || layerIdx >= this.waterColors.length) {
            return;
        }

        const colorIdx = this.waterColors[layerIdx];
        this._eventCallbacks.startPour?.(layerIdx, colorIdx);

        const color = Color.WHITE.fromHEX(WaterColors[colorIdx].base);
        this.flowingSprites.forEach(sprite => {
            sprite.node.active = true;
            sprite.color = color;
        });
    }

    /**
     * 动画事件：某层倒水结束
     * 注意：该方法名通常被 Animation Clip 事件直接调用
     */
    protected pourOutFinish(currentLayerIdx: number) {
        if (this.isPourOutCompleted) {
            return;
        }

        if (currentLayerIdx !== this.startColumnIndex) {
            this.showNextLayerSurface(currentLayerIdx);
            return;
        }

        for (let i = 3; i >= this.startColumnIndex; i--) {
            this.watersNode.children[i].active = false;
        }

        const animState = this.anim.getState(this.anim.defaultClip.name);
        const currentTime = animState.time;

        this.anim.pause();
        animState.wrapMode = AnimationClip.WrapMode.Reverse;
        animState.time = animState.duration - currentTime;
        animState.speed = [6, 5, 4, 3][currentLayerIdx];
        this.anim.resume();

        this.isPourOutCompleted = true;
        this._eventCallbacks.completePour?.(currentLayerIdx, this.waterColors[currentLayerIdx]);
        this.recycle();
    }

    /** 显示下一层水面（用于倒水过程中逐层露出水面） */
    protected showNextLayerSurface(index: number) {
        const nextIndex = index - 1;
        if (nextIndex < 0) {
            return;
        }
        const nextNode = this.watersNode.children[nextIndex];
        if (nextNode.active) {
            nextNode.children[0].active = true;
        }
    }

    /** 重置动画状态到初始值 */
    protected resetAnim() {
        const animState = this.anim.getState(this.anim.defaultClip.name);
        animState.speed = 1;
        animState.time = 0;
        animState.wrapMode = AnimationClip.WrapMode.Normal;
    }

    private initAnimationParams(addWaters: WaterColor[]) {
        this.isPourOutCompleted = false;
        this.startColumnIndex = this.waterColors.length - addWaters.length;
    }

    /** 播放倒水动画（返回 this 以支持链式 on(...)） */
    public play(addWaters: WaterColor[]) {
        this.resetAnim();
        this.initAnimationParams(addWaters);

        this.showTopSurfaceOnly();
        this.anim.play();
        return this;
    }

    /** 回收前清理回调与水流显示 */
    public recycle() {
        this._eventCallbacks = {};
        this.flowingSprites.forEach(sprite => {
            sprite.node.active = false;
        });
    }
}
