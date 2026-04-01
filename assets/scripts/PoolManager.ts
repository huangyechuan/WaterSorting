
import { _decorator, Component, Node, Tween, Vec3 } from 'cc';
import Pool from "./common/Pool";
import Glass from "./base/Glass";
import GlassPourOut from "./base/GlassPourOut";
import GlassFlowing from "./base/GlassFlowing";
import Utils from "./common/Utils";
import { GlassDataItem } from './GameLevel';
import { ParticleSystemPlay } from './ParticleSystemPlay';

const { ccclass, property } = _decorator;

@ccclass('PoolManager')
export class PoolManager extends Component {

    private static _instance: PoolManager | null = null;

    public static get instance(): PoolManager {
        if (!this._instance || !this._instance.isValid) {
            throw new Error('PoolManager.instance is not available.');
        }
        return this._instance;
    }

    @property(Node)
    protected glassTemplateNode: Node;

    @property(Node)
    protected pourOutAnimTemplateNode: Node;

    @property(Node)
    protected fullSealedEffectTemplateNode: Node;

    @property(Node)
    public poolRootNode: Node;

    protected glassNodePool: Pool;

    protected pourOutAnimNodePool: Pool;

    protected fullSealedEffectNodePool: Pool;

    /**
     * @description 对象池初始化（Cocos Creator生命周期函数）
     */
    onLoad(): void {
        if (PoolManager._instance && PoolManager._instance !== this && PoolManager._instance.isValid) {
            this.node.destroy();
            return;
        }
        PoolManager._instance = this;

        this.glassNodePool = Pool.create(this.glassTemplateNode);
        this.pourOutAnimNodePool = Pool.create(this.pourOutAnimTemplateNode);
        this.fullSealedEffectNodePool = Pool.create(this.fullSealedEffectTemplateNode);
    }

    public spawnGlass(): GlassFlowing {
        const node = this.glassNodePool.get();
        const glass = node.getComponent(GlassFlowing);
        if (!glass) {
            throw new Error('Glass template must have GlassFlowing component.');
        }
        return glass;
    }

    public unspawnGlass(glass: Glass): void {
        if (!glass?.node?.isValid) return;
        Tween.stopAllByTarget(glass.node);
        this.glassNodePool.put(glass.node);
    }

    public spawnPourOutAnim(sourceGlass: Glass): GlassPourOut {
        const node = this.pourOutAnimNodePool.get();
        node.parent = this.poolRootNode;
        node.worldPosition = sourceGlass.node.worldPosition.clone();
        const glassAnim = node.getComponent(GlassPourOut);
        glassAnim.init(Utils.deepClone(sourceGlass.info) as GlassDataItem);
        return glassAnim;
    }

    public unspawnPourOutAnim(anim: GlassPourOut): void {
        if (!anim?.node?.isValid) return;
        Tween.stopAllByTarget(anim.node);
        this.pourOutAnimNodePool.put(anim.node);
    }

    public spawnFullSealedEffect(pos?: Vec3): ParticleSystemPlay {
        const node = this.fullSealedEffectNodePool.get();
        node.active = true;
        pos && node.setPosition(pos);
        node.parent = this.poolRootNode;

        const effect = node.getComponent(ParticleSystemPlay);
        return effect;
    }

    public unspawnFullSealedEffect(effectNode: Node): void {
        if (!effectNode?.isValid) return;
        Tween.stopAllByTarget(effectNode);
        this.fullSealedEffectNodePool.put(effectNode);
    }

    onDestroy(): void {
        if (PoolManager._instance === this) {
            PoolManager._instance = null;
        }

        this.glassNodePool?.destroy();
        this.pourOutAnimNodePool?.destroy();
        this.fullSealedEffectNodePool?.destroy();

        this.glassNodePool = undefined;
        this.pourOutAnimNodePool = undefined;
        this.fullSealedEffectNodePool = undefined;
    }
}
