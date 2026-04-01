import Glass from '../base/Glass';
import { PoolManager } from '../PoolManager';

export default class GameHelper {
    /**
     * 满瓶密封特效展示
     * - 从对象池获取特效节点并播放
     * - 尝试将粒子颜色设置为当前瓶子的水面颜色
     * - 播放结束后回收到对象池
     */
    public static showFullSeled(glass: Glass): Promise<void> {
        return new Promise<void>((resolve) => {
            // 参数与节点有效性检查（避免场景切换/销毁时调用导致报错）
            if (!glass?.node?.isValid) return resolve();

            let pools: PoolManager;
            try {
                // PoolManager.instance 可能在部分场景未初始化，使用 try/catch 做兼容
                pools = PoolManager.instance;
            } catch {
                return resolve();
            }

            // 获取满瓶密封特效并校验
            // const effectParent = pools.fullSealedEffectParentNode?.isValid ? pools.fullSealedEffectParentNode : glass.node.parent;
            const fullSeled = pools.spawnFullSealedEffect(undefined, pools.fullSealedEffectParentNode);
            if (!fullSeled?.node?.isValid) return resolve();
            fullSeled.node.worldPosition = glass.node.worldPosition;

            if (fullSeled.ps) {
                // 将粒子颜色与水面颜色一致
                fullSeled.ps.startColor = glass.waterColor;
            }

            fullSeled.play(() => {
                // 播放结束后回收特效节点
                pools.unspawnFullSealedEffect(fullSeled.node);
                resolve();
            });
        });
    }
}

