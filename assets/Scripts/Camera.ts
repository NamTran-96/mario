import { _decorator, Component, Node, Vec3, misc, BoxCollider2D, Vec2 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Camera')
export class Camera extends Component {
    @property({type:Node})
    player = null;
    private current_position: Vec3;
    public maxCamX: number;
    start() {
        this.maxCamX = 0;
        this.current_position = this.node.getPosition();
    }

    update(deltaTime: number) {
        let current_position = this.node.getPosition();

        let positionPlayer = this.player.getChildByName('Mario_Small').getPosition();

        let target_position = new Vec3(positionPlayer.x <= 125 ? 0 : positionPlayer.x - 125, positionPlayer.y, 0);

        current_position.lerp(target_position, 1);

        current_position.x = misc.clampf(current_position.x, this.maxCamX, 224 * 16 - 320);

        if (this.maxCamX < current_position.x) this.maxCamX = current_position.x;

        this.node.setPosition(current_position.x, 0, 0);
    }
}

