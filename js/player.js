export class Player {
    constructor(x, y) {
        this.width = 28;
        this.height = 36;
        this.reset(x, y);

        this.speed = 4.2;
        this.jumpForce = -11.5;
        this.gravity = 0.55;
        this.maxFallSpeed = 12;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
    }

    update(input, platforms, canvasWidth, canvasHeight) {
        // Horizontal movement
        if (input.left) {
            this.vx = -this.speed;
        } else if (input.right) {
            this.vx = this.speed;
        } else {
            this.vx = 0;
        }

        // Jump
        if (input.jump && this.onGround) {
            this.vy = this.jumpForce;
            this.onGround = false;
        }

        // Gravity
        this.vy = Math.min(this.vy + this.gravity, this.maxFallSpeed);

        // Move X and resolve horizontal collisions
        this.x += this.vx;
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvasWidth) this.x = canvasWidth - this.width;

        for (const p of platforms) {
            if (this.intersects(p)) {
                if (this.vx > 0) {
                    this.x = p.x - this.width;
                } else if (this.vx < 0) {
                    this.x = p.x + p.width;
                }
            }
        }

        // Move Y and resolve vertical collisions
        this.y += this.vy;
        this.onGround = false;

        for (const p of platforms) {
            if (this.intersects(p)) {
                if (this.vy > 0) {
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.onGround = true;
                } else if (this.vy < 0) {
                    this.y = p.y + p.height;
                    this.vy = 0;
                }
            }
        }

        // Fell off bottom of screen
        return this.y > canvasHeight;
    }

    intersects(rect) {
        return (
            this.x < rect.x + rect.width &&
            this.x + this.width > rect.x &&
            this.y < rect.y + rect.height &&
            this.y + this.height > rect.y
        );
    }

    draw(ctx) {
        ctx.fillStyle = "#4cc9f0";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Simple eyes
        ctx.fillStyle = "#12121a";
        ctx.fillRect(this.x + 6, this.y + 8, 5, 5);
        ctx.fillRect(this.x + 17, this.y + 8, 5, 5);
    }
}
