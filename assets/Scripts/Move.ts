import { _decorator, Component, Node, RigidBody2D, Vec2, Animation, tween,
    Tween, CircleCollider2D, PolygonCollider2D, BoxCollider2D, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

const moveVec2 = {
    'LEFT': -1,
    'RIGHT': 1,
};

@ccclass('Move')
export class Move extends Component {
    @property()
    speed:number = 6;
    @property()
    jump:number = 19;
    public rigidBody: RigidBody2D;
    public force: Vec2;
    public move: string;
    public isJump: boolean;
    public isFinished: boolean;
    public timeMove: number;
    public tweenAction: any;
    public isDie: boolean;
    start() {
        this.timeMove = 0;
        this.move = '';
        this.isJump = false;
        this.isDie = false;
        this.isFinished = false;
        this.force = new Vec2(0, 0);
        this.rigidBody = this.node.getComponent(RigidBody2D);
    }

    actionMove(actionMove: string) {
        if (this.isDie) return;
        if (this.tweenAction) this.tweenAction.removeSelf();
        this.move = actionMove;
        this.force = new Vec2(moveVec2[actionMove], 0).multiplyScalar(this.speed);
        this.node.scale.set(moveVec2[actionMove], 1, 1);
        if (this.isJump) return;
        this.node.getComponent(Animation).play('Run');
        this.timeMove = +new Date();
    }

    actionJump() {
        if (this.isJump || this.rigidBody.linearVelocity.y === this.jump || this.isDie) return;
        this.isJump = true;
        this.rigidBody.linearVelocity = new Vec2(this.force.x, 1).multiplyScalar(this.jump);
        this.node.getComponent(Animation).play('Jump');
    }

    jumpHit() {
        this.isJump = true;
        this.node.getComponent(Animation).play('Jump');
        this.rigidBody.linearVelocity = new Vec2(0, 1).multiplyScalar(this.jump * 0.3);
    }

    hitLand() {
        if (!this.isJump || this.rigidBody.linearVelocity.y === this.jump || this.isDie) return;
        this.isJump = false;
        if (this.move) return this.node.getComponent(Animation).play('Run');

        this.node.getComponent(Animation).play('Idle');
        this.force = new Vec2(0, 0);
    }

    die() {
        if (this.isDie) return;

        this.isDie = true;

        this.node.getComponent(Animation).play('Die');
        this.node.getComponent(CircleCollider2D).enabled = false;
        this.node.getComponent(PolygonCollider2D).enabled = false;
        this.node.getComponent(BoxCollider2D).enabled = false;
        this.rigidBody.gravityScale = 0;
        this.force = new Vec2(0, 0);

        let positionMario = this.node.getPosition();

        this.tweenAction = tween(this.node).to( .4, {position: new Vec3(positionMario.x, positionMario.y + 10, positionMario.z)}, {
            easing: "quadIn",
        }).to( 2, {position: new Vec3(positionMario.x, positionMario.y - 320, positionMario.z)}, {
            easing: "linear",
        }).start();
    }

    idle(actionMove?: string) {
        if (!!actionMove && actionMove !== this.move || this.isDie) return;
        this.move = '';
        if (this.isJump) return;

        if (this.tweenAction) this.tweenAction.removeSelf();

        this.timeMove = +new Date() - this.timeMove;

        if (this.timeMove <= 1000) {
            this.force = new Vec2(0, 0);
            this.node.getComponent(Animation).play('Idle');
            return;
        }

        this.node.getComponent(Animation).play('Drift');
        this.tweenAction = tween(this.force).to( .25, new Vec2(0, 0), {
            easing: "linear",
            onComplete: () => {
                if (Math.abs(this.rigidBody.linearVelocity.x) === this.speed) return;
                this.node.getComponent(Animation).play('Idle');
            },
        }).start();
    }

    update(deltaTime: number) {
        this.rigidBody.linearVelocity = new Vec2(this.force.x, this.rigidBody.linearVelocity.y);
    }
}

