import { _decorator, Component, ParticleSystem2D } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('ParticleSystemPlay')
export class ParticleSystemPlay extends Component {

    @property(ParticleSystem2D)
    public ps: ParticleSystem2D;

    public play(complete?: () => void) {
        this.node.active = true;
        if (this.ps) {
            this.ps.resetSystem();
            if (this.ps.duration > 0) {
                this.scheduleOnce(complete, this.ps.duration + this.ps.life + this.ps.lifeVar);
            }
        }
    }

    public stop() {
        this.ps && this.ps.stopSystem();
        this.node.active = false;
    }
}
