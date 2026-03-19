import { _decorator, Component, Node, Vec3, BoxCollider2D } from 'cc';
const { ccclass, property } = _decorator;
import {Map} from "db://assets/Scripts/Map";

@ccclass('Block')
export class Block extends Component {
    public Map: Map;
    public mapX: number;
    public mapY: number;
    start() {

    }

    update(deltaTime: number) {
        let x = this.node.getPosition().x / 16;


        if (this.Map && this.Map.positionX >= 0 && (x < (this.Map.positionX - 1) || x > this.Map.positionX + 20)) {
            this.setActive(false);
        }
    }

    setActive(isActive: boolean) {
        this.node.getComponent(BoxCollider2D).enabled = isActive;
    }

    setPosition(x: number, y: number) {
        this.mapX = x;
        this.mapY = y;
        let positionX:number = x * 16;
        let positionY:number = 240 - (y + 1) * 16;
        this.node.setPosition(new Vec3(positionX, positionY, 0));
        this.setActive(true);
    }
}

