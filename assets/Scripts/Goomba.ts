import { _decorator, Component, Node, RigidBody2D, Vec2, PolygonCollider2D, Contact2DType,
    Collider2D, CircleCollider2D, Animation } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Goomba')
export class Goomba extends Component {
    @property()
    speed:number = 1;
    public rigidBody: RigidBody2D;
    public force: Vec2;
    public isDie: boolean;
    start() {
        this.isDie = false;
        this.force = new Vec2(0, 0);
        this.rigidBody = this.node.getComponent(RigidBody2D);
        this.force = new Vec2(-0.2, 0).multiplyScalar(this.speed);
        this.node.getComponent(PolygonCollider2D).on(Contact2DType.BEGIN_CONTACT, (selfCollider: Collider2D, otherCollider: Collider2D) => {
            switch (true) {
                case otherCollider.node.name.includes('Pipe'):
                    this.force = new Vec2(-this.force.x, 0);
                    break;
                case otherCollider.node.name.includes('Line'):
                    this.node.getComponent(CircleCollider2D).enabled = false;
                    this.node.getComponent(PolygonCollider2D).enabled = false;
                    this.rigidBody.gravityScale = 0;
                    break;
            }
        }, this);
    }

    die() {
        if (this.isDie) return;
        this.isDie = true;
        this.node.getComponent(CircleCollider2D).enabled = false;
        this.node.getComponent(PolygonCollider2D).enabled = false;
        this.rigidBody.gravityScale = 0;
        this.force = new Vec2(0, 0);
        this.node.getChildByName('Image').getComponent(Animation).play('Die');
    }


    update(deltaTime: number) {
        this.rigidBody.linearVelocity = new Vec2(this.force.x, this.rigidBody.linearVelocity.y);
    }
}

