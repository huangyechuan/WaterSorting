import { _decorator, Component, EventTouch, Node, tween, v3, Vec2 } from 'cc';
import { PoolManager } from './PoolManager';
import Glass from './base/Glass';
import { WaterColor } from './GameConstant';
import Utils from './common/Utils';
import GameLevel, { GlassDataItem } from './GameLevel';
import GlassFlowing from './base/GlassFlowing';
import GameHelper from './common/GameHelper';

const { ccclass, property } = _decorator;

type UndoSnapshot = [Glass, WaterColor[]];

@ccclass('GlassManager')
export class GlassManager extends Component {
    @property(Node)
    protected touchAreaNode: Node;

    @property(Node)
    protected glassRootNode: Node;

    /** 当前关卡数据 */
    public level: GameLevel;

    /** 当前关卡中生成的玻璃瓶实例列表 */
    public glassList: Glass[] = [];

    /** 撤销栈：记录一次倒水前的两个瓶子状态快照 */
    public undoHistory: UndoSnapshot[] = undefined;

    /** 是否已结束（结束后不再响应触摸） */
    public isFinished = false;

    private levelClearedEmitted = false;

    /**
     * 加载关卡：清空旧瓶子并按关卡数据重新生成
     * @param level 关卡数据
     */
    public loadLevel(level: GameLevel) {
        this.level = level;
        this.levelClearedEmitted = false;
        this.isFinished = false;

        this.glassRootNode.removeAllChildren();
        this.glassList = [];

        for (let i = 0, len = level.glasses.length; i < len; i++) {
            const glassData = level.glasses[i];
            const glass = this.createGlass(glassData);
            this.glassList.push(glass);
        }

        this.scheduleOnce(() => {
            this.glassList.forEach(glass => {
                glass.resetSurface();
            });
        }, 0.0);
    }

    /** 开始游戏：注册触摸事件并进入可交互状态 */
    public startGame() {
        this.registerTouchListener();
        this.levelClearedEmitted = false;
        this.isFinished = false;
    }

    /** 交换颜色演示：随机打乱指定瓶子中的水层 */
    public shuffleGlassLayers(glass: Glass) {
        this.schedule(() => {
            glass.randExchangeColors();
        }, 0.17, 8);
    }

    /** 撤销最近一次有效倒水 */
    public undoLastMove() {
        if (!this.undoHistory) {
            return;
        }

        this.undoHistory.forEach(([glass, layers]) => {
            glass.reset(layers);
        });
        this.undoHistory = undefined;
    }

    /**
     * 动态添加一个空/新玻璃瓶，并保持关卡数据有序
     * @param glassData 新增玻璃瓶数据
     */
    public addGlass(glassData: GlassDataItem) {
        if (!glassData) {
            return;
        }

        this.level.glasses.push(glassData);
        this.level.glasses.sort((a, b) => {
            if (a.pos.y !== b.pos.y) {
                return b.pos.y - a.pos.y;
            }
            return a.pos.x - b.pos.x;
        });

        const glass = this.createGlass(glassData);
        this.glassList.push(glass);
    }

    /** 创建并摆放一个玻璃瓶实例 */
    protected createGlass(glassData: GlassDataItem) {
        const glass = PoolManager.instance.spawnGlass();
        glass.init(Utils.deepClone(glassData) as GlassDataItem);

        const glassNode = glass.node;
        glassNode.position = v3(glassData.pos.x, glassData.pos.y, 0);
        glassNode.parent = this.glassRootNode;
        glassNode.active = true;

        return glass;
    }

    /** 注册触摸事件：负责处理选中、倒水与取消选中 */
    protected registerTouchListener() {
        this.touchAreaNode.targetOff(this);

        let selectedGlass: Glass = undefined;

        this.touchAreaNode.on(Node.EventType.TOUCH_END, (touch: EventTouch) => {
            if (this.isFinished) {
                return;
            }

            const targetGlass = this.findTouchedGlass(touch.getUILocation());
            if (!this.isSelectableGlass(targetGlass)) {
                return;
            }

            if (selectedGlass && targetGlass === selectedGlass) {
                selectedGlass.putDown();
                selectedGlass = undefined;
                return;
            }

            if (selectedGlass && !selectedGlass.isEmpty && !targetGlass.isFull) {
                if (this.tryPourWater(selectedGlass, targetGlass)) {
                    selectedGlass = undefined;
                    return;
                }
            }

            selectedGlass?.putDown();
            this.pickUpGlass(targetGlass);
            selectedGlass = targetGlass;
        }, this);
    }

    /** 根据触摸位置查找被点中的玻璃瓶 */
    private findTouchedGlass(location: Vec2) {
        return this.glassList.find(glass => glass.getTouchBoundingBoxToWorld().contains(location));
    }

    /** 玻璃瓶是否可被选中（存在/激活/未被密封） */
    private isSelectableGlass(glass: Glass) {
        return glass?.node.active && !glass.isSealed();
    }

    /**
     * 尝试把 src 的水倒入 target
     * - 目标为空瓶，或目标顶层颜色与源顶层一致时允许倒水
     */
    private tryPourWater(src: Glass, target: Glass) {
        if (src.waterColorID === target.waterColorID || target.isEmpty) {
            this.playPourWater(src, target);
            return true;
        }
        return false;
    }

    /** 倒水主流程：生成倒水动画并同步更新逻辑层状态 */
    protected playPourWater(source: Glass, target: Glass): void {
        source.node.active = false;

        const undoHistory: UndoSnapshot[] = [];
        undoHistory.push([source, [...source.info.layers] as WaterColor[]]);
        undoHistory.push([target, [...target.info.layers] as WaterColor[]]);
        this.undoHistory = undefined;

        const pourAnim = PoolManager.instance.spawnPourOutAnim(source);
        const targetAnim = target as GlassFlowing;

        if (source.node.x > target.node.x) {
            pourAnim.node.scale = v3(-1, 1, 1);
        } else {
            pourAnim.node.scale = v3(1, 1, 1);
        }

        const transferred: WaterColor[] = [];
        let virtualTargetCount = target.info.layers.length;
        let virtualTargetTopColor = target.waterColorID;
        let virtualTargetIsEmpty = virtualTargetCount === 0;

        while (!source.isEmpty && !source.isAllHide() && virtualTargetCount < 4) {
            if (!virtualTargetIsEmpty && source.waterColorID !== virtualTargetTopColor) {
                break;
            }

            const water = source.pourOutWater();
            if (water === WaterColor.None) {
                break;
            }
            transferred.push(water);

            if (virtualTargetIsEmpty) {
                virtualTargetIsEmpty = false;
                virtualTargetTopColor = water;
            }
            virtualTargetCount++;
        }

        source.updateDisplayState();

        const worldPosition = targetAnim.flowingNode.worldPosition;
        const pickupFromPosition = source.node.worldPosition.clone().add3f(17, 220, 0);
        pourAnim.pickUpMoveTo(pickupFromPosition.clone().add3f(0, source.pickupHeight, 0), worldPosition);

        let started = false;
        pourAnim.play(transferred).on('startPour', (_layerIdx: number, color: WaterColor) => {
            targetAnim.play(color);
            if (!started) {
                started = true;
            }
        }).on('completePour', async (_layerIdx: number) => {
            const pourAnimBack = pourAnim.putDownBack().then(() => {
                PoolManager.instance.unspawnPourOutAnim(pourAnim);
                source.node.active = true;
                source.putDown();

                this.scheduleOnce(() => {
                    if (source.isAllHide()) {
                        source.showHide();
                    }
                }, 0.1);
            });

            targetAnim.complete().then(async () => {
                if (target.isSealed()) {
                    this.undoHistory = undefined;
                    await GameHelper.showFullSeled(targetAnim);
                    await this.flyOutAndRecycle(targetAnim);
                    await pourAnimBack;
                    this.emitLevelClearedIfNeeded();
                } else {
                    this.undoHistory = undoHistory;
                }
            });
        });
    }

    private removeGlassFromList(glass: Glass) {
        const index = this.glassList.indexOf(glass);
        if (index >= 0) {
            this.glassList.splice(index, 1);
        }
    }

    private async flyOutAndRecycle(glass: Glass) {
        this.removeGlassFromList(glass);

        const tw = tween(glass.node).by(0.5, { position: v3(0, 1000, 0) });
        await Utils.waitForTweenComplete(tw);

        PoolManager.instance.unspawnGlass(glass);
    }

    private emitLevelClearedIfNeeded() {
        if (this.levelClearedEmitted) {
            return;
        }

        if (this.glassList.length === 0 || this.glassList.every(glass => glass.isEmpty)) {
            this.levelClearedEmitted = true;
            this.isFinished = true;
            this.node.emit('levelCleared');
        }
    }

    /** 将玻璃瓶抬起，表示选中 */
    protected pickUpGlass(glass: Glass) {
        glass.pickup();
    }
}
