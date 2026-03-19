import {
    _decorator, Component, Node, input, Input, PhysicsSystem2D,
    Contact2DType, Collider2D, IPhysics2DContact, Animation, CircleCollider2D,
    PolygonCollider2D, BoxCollider2D
} from 'cc';
import {Move} from "db://assets/Scripts/Move";
import {Goomba} from "db://assets/Scripts/Goomba";
const { ccclass, property } = _decorator;

const keyMove = {
    39: 'RIGHT',
    37: 'LEFT',
    38: 'JUMP',
};
@ccclass('Player')
export class PlayerMove extends Component {
    public mario: Move;
    start() {
        this.mario = this.node.getChildByName('Mario_Small').getComponent(Move);

        input.on(Input.EventType.KEY_DOWN, (event) => {
            if (!keyMove[event.keyCode]) return;
            if (keyMove[event.keyCode] === 'JUMP') return this.mario.actionJump();
            this.mario.actionMove(keyMove[event.keyCode])
        });

        input.on(Input.EventType.KEY_UP, (event) => {
            if (!keyMove[event.keyCode]) return;
            if (keyMove[event.keyCode] === 'JUMP') return;
            this.mario.idle(keyMove[event.keyCode])
        });

        this.mario.getComponent(CircleCollider2D).on(Contact2DType.PRE_SOLVE, (selfCollider: Collider2D, otherCollider: Collider2D) => {
            if (otherCollider.node.name === 'Goomba') return;
            this.mario.hitLand()
        }, this);

        this.mario.getComponent(CircleCollider2D).on(Contact2DType.BEGIN_CONTACT, this.hitEnemy, this)

        this.mario.getComponent(PolygonCollider2D).on(Contact2DType.BEGIN_CONTACT, this.hitBlock, this);

        // this.mario.getComponent(BoxCollider2D).on(Contact2DType.BEGIN_CONTACT, (selfCollider: Collider2D, otherCollider: Collider2D) => {
        //
        //     switch (true) {
        //         case otherCollider.node.name === 'Goomba' && !otherCollider.node.getComponent(Goomba).isDie:
        //             this.mario.die();
        //             break;
        //     }
        // }, this);
    }

    hitBlock(selfCollider: Collider2D, otherCollider: Collider2D) {
        otherCollider.node.getChildByName("Image")?.getComponent(Animation)?.play("HitBlock")
    }
    hitEnemy(selfCollider: Collider2D, otherCollider: Collider2D) {
        switch (true) {
            case otherCollider.node.name === 'Goomba':
                otherCollider.node.getComponent(Goomba).die();
                this.mario.jumpHit();
                break;
        }
    }

    update(deltaTime: number) {
    }
}

