import {
    _decorator, Component, Node, input, Input,
    Contact2DType, Collider2D, Animation, CircleCollider2D,
    PolygonCollider2D
} from 'cc';
import { Move } from "db://assets/Scripts/Move";
import { Goomba } from "db://assets/Scripts/Goomba";
const { ccclass, property } = _decorator;

// Mã phím điều khiển
const KEY_CODES = {
    LEFT: 37,
    RIGHT: 39,
    JUMP: 38,
};

@ccclass('Player')
export class Player extends Component {
    private _mario: Move | null = null;

    onLoad(): void {
        // Khởi tạo tham chiếu đến Mario
        const marioNode = this.node.getChildByName('Mario_Small');
        if (marioNode) {
            this._mario = marioNode.getComponent(Move);
        }
    }

    start(): void {
        if (!this._mario) return;

        // Thiết lập lắng nghe bàn phím
        this._setupKeyboardInput();

        // Thiết lập lắng nghe va chạm
        this._setupCollisionListeners();
    }

    onDestroy(): void {
        // Hủy lắng nghe sự kiện bàn phím khi hủy đối tượng
        input.off(Input.EventType.KEY_DOWN);
        input.off(Input.EventType.KEY_UP);
    }

    update(deltaTime: number): void {
        // Logic game mỗi frame (nếu cần)
    }

    /**
     * Thiết lập lắng nghe bàn phím cho di chuyển nhân vật
     */
    private _setupKeyboardInput(): void {
        input.on(Input.EventType.KEY_DOWN, (event: any) => {
            const keyCode = event.keyCode;
            
            if (keyCode === KEY_CODES.JUMP) {
                this._mario?.actionJump();
                return;
            }

            if (keyCode === KEY_CODES.LEFT) {
                this._mario?.actionMove('LEFT');
            } else if (keyCode === KEY_CODES.RIGHT) {
                this._mario?.actionMove('RIGHT');
            }
        }, this);

        input.on(Input.EventType.KEY_UP, (event: any) => {
            const keyCode = event.keyCode;
            
            if (keyCode === KEY_CODES.JUMP) return;

            if (keyCode === KEY_CODES.LEFT || keyCode === KEY_CODES.RIGHT) {
                this._mario?.idle(keyCode === KEY_CODES.LEFT ? 'LEFT' : 'RIGHT');
            }
        }, this);
    }

    /**
     * Thiết lập lắng nghe va chạm
     */
    private _setupCollisionListeners(): void {
        if (!this._mario) return;

        const circleCollider = this._mario.getComponent(CircleCollider2D);
        const polygonCollider = this._mario.getComponent(PolygonCollider2D);

        // Lắng nghe va chạm với mặt đất
        if (circleCollider) {
            circleCollider.on(Contact2DType.PRE_SOLVE, (selfCollider: Collider2D, otherCollider: Collider2D) => {
                if (otherCollider.node.name === 'Goomba') return;
                this._mario?.hitLand();
            }, this);

            // Lắng nghe va chạm với kẻ địch
            circleCollider.on(Contact2DType.BEGIN_CONTACT, this._handleEnemyCollision, this);
        }

        // Lắng nghe va chạm với block
        if (polygonCollider) {
            polygonCollider.on(Contact2DType.BEGIN_CONTACT, this._handleBlockCollision, this);
        }
    }

    /**
     * Xử lý va chạm với block
     */
    private _handleBlockCollision(selfCollider: Collider2D, otherCollider: Collider2D): void {
        const imageNode = otherCollider.node.getChildByName("Image");
        if (imageNode) {
            const animation = imageNode.getComponent(Animation);
            animation?.play("HitBlock");
        }
    }

    /**
     * Xử lý va chạm với kẻ địch
     */
    private _handleEnemyCollision(selfCollider: Collider2D, otherCollider: Collider2D): void {
        if (otherCollider.node.name !== 'Goomba') return;

        const goombComponent = otherCollider.node.getComponent(Goomba);
        if (goombComponent && !goombComponent.isDie) {
            goombComponent.die();
            this._mario?.jumpHit();
        }
    }
}

