import { _decorator, Component, Node, TiledLayer, Prefab, instantiate, BoxCollider2D } from 'cc';
import {Block} from "db://assets/Scripts/Block";
const { ccclass, property } = _decorator;

@ccclass('Map')
export class Map extends Component {
    @property({type:Node})
    Camera = null;
    @property({type:Node})
    Group = null;
    @property({type:Prefab})
    GroundBlock = null;
    @property({type:Prefab})
    HardBlock = null;
    @property({type:Prefab})
    Brick = null;
    @property({type:Prefab})
    MysteryBlock = null;
    @property({type:Prefab})
    PipeBottom0 = null;
    @property({type:Prefab})
    PipeBottom1 = null;
    @property({type:Prefab})
    PipeTop0 = null;
    @property({type:Prefab})
    PipeTop1 = null;
    public TiledMap: TiledLayer;
    public height: number;
    public width: number;
    public nameArr: string[];
    public positionX: number;
    start() {
        this.TiledMap = this.node.getChildByName('Map').getComponent(TiledLayer);
        this.height = this.TiledMap.getLayerSize().height;
        this.width = this.TiledMap.getLayerSize().width;

        this.positionX = 0;

        this.nameArr = this.TiledMap.getTileSets().map(function(item) {
            return item.name;
        });

        this.drawMap();
    }

    drawMap() {
        let width: number = 22;

        for (let y: number = 0;y < this.height; y++) {
            for (let x: number = (this.positionX - 1 < 0 ? 0 : (this.positionX - 1)); x < width + this.positionX; x++) {
                let idxPosition: number = this.TiledMap.tiles[y * this.width + x];
                try {
                    this.drawBlock(idxPosition, x, y);
                } catch (e) {
                    console.log(e)
                }
            }
        }
    }

    drawBlock(idxPosition: number, x: number, y: number) {
        if (idxPosition === 0) return;

        let name: string = this.nameArr[idxPosition - 1];

        if (!name) return;

        let idx = this.Group.children.findIndex(e => e.getComponent(Block).mapX === x && e.getComponent(Block).mapY === y && e.name === name);

        if (idx > -1) return this.Group.children[idx].getComponent(Block).setPosition(x, y);

        idx = this.Group.children.findIndex(e => e.name === name && !e.getComponent(BoxCollider2D).enabled);

        if (idx > -1) return this.Group.children[idx].getComponent(Block).setPosition(x, y);

        let i = instantiate(this[name]);
        i.parent = this.Group;
        i.getComponent(Block).Map = this;
        i.getComponent(Block).setPosition(x, y);
    }

    update(deltaTime: number) {
        const numX = Math.round(this.Camera.getPosition().x / 16);

        if (this.positionX === numX) return;

        this.positionX = numX;

        this.drawMap();
    }
}

