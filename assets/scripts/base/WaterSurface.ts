import { _decorator, Component, Material, Node, Sprite } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('WaterSurface')
export default class WaterSurface extends Component {
    @property({ tooltip: '是否开启水面波动效果' })
    protected surfaceEffect = false;

    @property({ type: Node, tooltip: '包含不同水位节点的容器（0-3级水位）' })
    protected watersNode: Node;

    private waterMaterial: Material = null;
    private waveTime = 0;
    private waveAmplitude = 0;

    /** 重置当前水面的波动材质参数 */
    public reset() {
        this.waterMaterial = undefined;

        const surfaceSprite = this.getActiveSurfaceSprite();
        if (!surfaceSprite) {
            return;
        }

        surfaceSprite.node.active = true;

        this.waterMaterial = surfaceSprite.getMaterialInstance(0);
        if (!this.waterMaterial) {
            return;
        }

        this.surfaceEffect = true;
        this.waveTime = 0;
        this.waveAmplitude = 8;

        this.waterMaterial.setProperty('randomSeed', Math.random() * 1000);
        this.waterMaterial.setProperty('waveAmplitude', this.waveAmplitude);
        this.waterMaterial.setProperty('waveFrequency', 50);
        this.waterMaterial.setProperty('waveSpeed', 5);
        this.waterMaterial.setProperty('edgeDamping', 1);
        this.waterMaterial.setProperty('time', 0);
        this.waterMaterial.setProperty('mainTexture', surfaceSprite.spriteFrame.texture);
    }

    /**
     * 查找当前激活水位的“水面 Sprite”
     * - 从高水位到低水位倒序查找
     * - 返回找到的节点的第一个子节点 Sprite（约定结构）
     */
    protected getActiveSurfaceSprite() {
        const surfaceNode = this.getActiveSurfaceNode();
        if (!surfaceNode) {
            return null;
        }
        return surfaceNode.children[0].getComponent(Sprite);
    }

    /** 查找当前激活的水位节点（优先返回最高水位） */
    protected getActiveSurfaceNode() {
        for (let i = 3; i >= 0; i--) {
            const waterNode = this.watersNode.children[i];
            if (waterNode.active) {
                return waterNode;
            }
        }
        return null;
    }

    protected update(dt: number) {
        if (!this.surfaceEffect) {
            return;
        }

        if (!this.waterMaterial && this.getActiveSurfaceNode()) {
            this.reset();
        }

        if (!this.waterMaterial) {
            return;
        }

        this.waveTime += dt;
        this.waveAmplitude -= dt;

        if (this.waveAmplitude <= 0) {
            this.waveAmplitude = 0;
            this.surfaceEffect = false;
        }

        this.waterMaterial.setProperty('time', this.waveTime);
        this.waterMaterial.setProperty('waveAmplitude', this.waveAmplitude);
    }
}
