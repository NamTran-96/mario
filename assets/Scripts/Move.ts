import {
    _decorator, Component, RigidBody2D, Vec2, Animation, tween,
    CircleCollider2D, PolygonCollider2D, BoxCollider2D, Vec3
} from 'cc';
const { ccclass, property } = _decorator;

// Hướng di chuyển sang giá trị số
const MOVE_DIR: Record<string, number> = { LEFT: -1, RIGHT: 1 };

// Hằng số vật lý
const PHYSICS = {
    EPSILON:             1,   // ngưỡng floating-point nhỏ nhất
    MOVE_THRESHOLD:      1000,   // ms - ngưỡng kích hoạt drift
    DRIFT_DURATION:      0.25,
    JUMP_HIT_SCALE:      0.3,
    DEATH_RISE_DURATION: 0.4,
    DEATH_FALL_DURATION: 2.0,
    DEATH_RISE_HEIGHT:   10,
    DEATH_FALL_HEIGHT:   320,
} as const;

@ccclass('Move')
export class Move extends Component {
    // Cấu hình (có thể chỉnh trong Cocos Inspector)
    @property() public speed: number = 6;
    @property() public jump:  number = 19;

    // Component references - cache lại để tránh getComponent mỗi frame
    private _rb:   RigidBody2D | null = null;
    private _anim: Animation   | null = null;

    // Trạng thái nội bộ
    private _force:    Vec2    = new Vec2(0, 0);
    private _moveDir:  string  = '';
    private _isJump:   boolean = false;
    private _isDead:   boolean = false;
    private _tweenRef: any     = null;
    private _moveTime: number  = 0;  // timestamp lúc bắt đầu chạy

    /** Trạng thái chết - đọc từ bên ngoài qua getter */
    public get isDie(): boolean { return this._isDead; }

    // ─── Lifecycle ───────────────────────────────────────────────────────────

    onLoad(): void {
        this._rb   = this.node.getComponent(RigidBody2D);
        this._anim = this.node.getComponent(Animation);
    }

    start(): void {
        this._reset();
    }

    onDestroy(): void {
        this._clearTween();
    }

    // ─── Public API ──────────────────────────────────────────────────────────

    /** Bắt đầu di chuyển theo hướng chỉ định ('LEFT' | 'RIGHT') */
    public actionMove(direction: string): void {
        if (this._isDead) return;

        this._clearTween();
        this._moveDir = direction;

        const dir = MOVE_DIR[direction];
        this._force = new Vec2(dir, 0).multiplyScalar(this.speed);
        this.node.scale.set(dir, 1, 1);

        if (!this._isJump) {
            this._anim?.play('Run');
            this._moveTime = Date.now();
        }
    }

    /** Nhảy (chỉ khi đang đứng trên mặt đất) */
    public actionJump(): void {
        if (this._isJump || this._isDead || !this._rb) return;
        // Kiểm tra xem có đang nhảy/rơi (dùng epsilon thay vì === 0)
        console.log('Current vertical velocity:', this._rb.linearVelocity.y);
        if (Math.abs(this._rb.linearVelocity.y) > PHYSICS.EPSILON) return;

        this._isJump = true;
        this._rb.linearVelocity = new Vec2(this._force.x, 1).multiplyScalar(this.jump);
        this._anim?.play('Jump');
    }

    /** Nhảy nhỏ sau khi giẫm lên kẻ địch */
    public jumpHit(): void {
        if (this._isDead || !this._rb) return;

        this._isJump = true;
        this._rb.linearVelocity = new Vec2(0, 1).multiplyScalar(this.jump * PHYSICS.JUMP_HIT_SCALE);
        this._anim?.play('Jump');
    }

    /** Xử lý khi nhân vật chạm đất */
    public hitLand(): void {
        if (!this._isJump || this._isDead || !this._rb) return;
        if (this._rb.linearVelocity.y === this.jump) return;

        this._isJump = false;

        if (this._moveDir) {
            this._anim?.play('Run');
        } else {
            this._force = new Vec2(0, 0);
            this._anim?.play('Idle');
        }
    }

    /** Nhân vật chết */
    public die(): void {
        if (this._isDead) return;

        this._isDead = true;
        this._force  = new Vec2(0, 0);
        this._anim?.play('Die');

        // Tắt toàn bộ collider
        this.node.getComponent(CircleCollider2D)!.enabled  = false;
        this.node.getComponent(PolygonCollider2D)!.enabled = false;
        this.node.getComponent(BoxCollider2D)!.enabled     = false;

        // Tắt trọng lực, dùng tween để điều khiển vị trí
        if (this._rb) this._rb.gravityScale = 0;

        this._playDeathTween();
    }

    /** Dừng di chuyển, phát idle hoặc drift tuỳ thời gian chạy */
    public idle(direction?: string): void {
        if (this._isDead) return;
        if (direction && direction !== this._moveDir) return;

        this._moveDir = '';
        if (this._isJump) return;

        this._clearTween();

        const elapsed = Date.now() - this._moveTime;

        if (elapsed <= PHYSICS.MOVE_THRESHOLD) {
            // Dừng ngay nếu di chuyển quá ngắn
            this._force = new Vec2(0, 0);
            this._anim?.play('Idle');
            return;
        }

        // Trượt dần (drift) khi đang chạy nhanh
        this._anim?.play('Drift');
        this._tweenRef = tween(this._force)
            .to(PHYSICS.DRIFT_DURATION, new Vec2(0, 0), {
                easing: 'linear',
                onComplete: () => {
                    if (this._rb && Math.abs(this._rb.linearVelocity.x) > 0) return;
                    this._anim?.play('Idle');
                },
            })
            .start();
    }

    // ─── Update ──────────────────────────────────────────────────────────────

    update(_dt: number): void {
        if (this._rb) {
            // Chỉ ghi đè vận tốc ngang, giữ nguyên vận tốc dọc (trọng lực)
            this._rb.linearVelocity = new Vec2(this._force.x, this._rb.linearVelocity.y);
        }
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private _reset(): void {
        this._force    = new Vec2(0, 0);
        this._moveDir  = '';
        this._isJump   = false;
        this._isDead   = false;
        this._moveTime = 0;
    }

    private _clearTween(): void {
        if (this._tweenRef) {
            this._tweenRef.removeSelf();
            this._tweenRef = null;
        }
    }

    /** Tween animation chết: nhảy lên → rơi xuống */
    private _playDeathTween(): void {
        this._clearTween();
        const p = this.node.getPosition();

        this._tweenRef = tween(this.node)
            .to(PHYSICS.DEATH_RISE_DURATION,
                { position: new Vec3(p.x, p.y + PHYSICS.DEATH_RISE_HEIGHT, p.z) },
                { easing: 'quadIn' })
            .to(PHYSICS.DEATH_FALL_DURATION,
                { position: new Vec3(p.x, p.y - PHYSICS.DEATH_FALL_HEIGHT, p.z) },
                { easing: 'linear' })
            .start();
    }
}

