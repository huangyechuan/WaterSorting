import { _decorator, Component, director, Label } from 'cc';
import { GlassManager } from "./GlassManager";
import GameData from "./GameData";
import GameLevel from './GameLevel';

const { ccclass, property } = _decorator;

@ccclass('GameController')
export class GameController extends Component {
    @property(GlassManager)
    protected glassManager: GlassManager;

    @property(Label)
    protected levelLabel: Label;

    public level: GameLevel;
    public gameData: GameData;

    start() {
        this.gameData = new GameData();
        this.level = new GameLevel();
        this.level.bindGameData(this.gameData);
        this.glassManager.node.on('levelCleared', this.handleLevelCleared, this);
        this.restartLevel();
    }

    onDestroy() {
        this.glassManager?.node?.off('levelCleared', this.handleLevelCleared, this);
    }

    protected async restartLevel() {
        await this.level.load();

        this.updateLevelLabel();

        this.glassManager.loadLevel(this.level);
        this.glassManager.startGame();
    }

    protected async handleLevelCleared() {
        this.level.nextLevel();
        await this.restartLevel();
    }

    protected updateLevelLabel() {
        if (!this.levelLabel?.node?.isValid) return;
        const levelIndex = this.gameData?.info?.level ?? 0;
        this.levelLabel.string = `第${levelIndex + 1}关`;
    }

    protected switchLevel(_, direction: string) {
        if (direction == '-1') {
            this.level.prevLevel();
        } else {
            this.level.nextLevel();
        }
        this.restartLevel();
    }

    protected openLevelEditor() {
        director.loadScene('editor');
    }
}
