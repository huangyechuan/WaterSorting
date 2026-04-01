
import { instantiate, Node, NodePool, Prefab } from 'cc';

/**
 * 节点对象池（对 Cocos Creator NodePool 的轻量封装）
 *
 * 使用方式：
 * - Pool.create(prefabOrNode, initialSize) 创建对象池
 * - get() 从池中获取节点（池空时会自动实例化）
 * - put(node) 回收到池中（会自动隐藏并断开父子关系）
 */
export default class Pool {

    protected _nodePool: NodePool;
    protected _template: Prefab | Node = null;

    constructor() {
        this._nodePool = new NodePool();
    }

    /**
     * 创建并初始化一个对象池
     * @param template 作为实例来源的 Prefab 或 Node（会使用 instantiate 复制）
     * @param initialSize 预创建数量
     */
    public static create(template: Prefab | Node, initialSize: number = 0): Pool {
        const pool = new Pool();
        pool.init(template, initialSize);
        return pool;
    }

    /**
     * 销毁对象池（清空缓存并释放模板引用）
     */
    public destroy() {
        this.clear();
        this._template = null;
    }

    /**
     * 初始化对象池
     * @param template 作为实例来源的 Prefab 或 Node（会使用 instantiate 复制）
     * @param initialSize 预创建数量
     */
    public init(template: Prefab | Node, initialSize: number = 0): void {
        this._template = template;
        for (let i = 0; i < initialSize; i++) {
            const node = instantiate(this._template) as Node;
            this._nodePool.put(node);
        }
    }

    /**
     * 清空对象池（不影响模板引用）
     */
    public clear(): void {
        this._nodePool.clear();
    }

    /**
     * 从对象池获取一个节点
     * - 池中有缓存：直接取出
     * - 池为空：使用模板进行 instantiate
     */
    public get(): Node {
        if (!this._template) {
            throw new Error('Pool is not initialized: template is null.');
        }

        let node = this._nodePool.get();
        if (!node) {
            node = instantiate(this._template) as Node;
        }
        node.active = true;
        return node;
    }

    /**
     * 回收节点到对象池
     * @param node 要回收的节点
     */
    public put(node: Node): void {
        if (!node?.isValid) {
            return;
        }
        node.active = false;
        node.parent = null;
        this._nodePool.put(node);
    }

}
