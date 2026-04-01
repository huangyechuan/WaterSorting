import { _decorator, Component, director } from 'cc';

const { ccclass } = _decorator;

@ccclass('HomeSceneController')
export class HomeSceneController extends Component {
  onStartClicked() {
    director.loadScene('GameScene');
  }
}

