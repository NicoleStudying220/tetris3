class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        this.createLoadingBar();
        this.loadBlockSprites();
        this.loadUIAssets();
        this.loadAudioAssets();
    }

    create() {
        this.createAnimations();
        this.initGameData();
        this.time.delayedCall(500, () => {
            this.scene.start('GameScene');
        });
    }

    createLoadingBar() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 4, height / 2 - 30, width / 2, 50);

        const progressBar = this.add.graphics();

        const loadingText = this.add.text(width / 2, height / 2 - 50, '加载中...', {
            font: '20px Arial',
            fill: '#ffffff'
        }).setOrigin(0.5, 0.5);

        const percentText = this.add.text(width / 2, height / 2 + 50, '0%', {
            font: '18px Arial',
            fill: '#ffffff'
        }).setOrigin(0.5, 0.5);

        const assetText = this.add.text(width / 2, height / 2 + 80, '', {
            font: '14px Arial',
            fill: '#ffffff'
        }).setOrigin(0.5, 0.5);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x4CAF50, 1);
            progressBar.fillRect(width / 4 + 10, height / 2 - 20, (width / 2 - 20) * value, 30);
            percentText.setText(parseInt(value * 100) + '%');
        });

        this.load.on('fileprogress', (file) => {
            assetText.setText(`加载中: ${file.key}`);
        });

        this.load.on('complete', () => {
            this.tweens.add({
                targets: [progressBar, progressBox, loadingText, percentText, assetText],
                alpha: 0,
                duration: 300,
                ease: 'Power2',
                onComplete: () => {
                    progressBar.destroy();
                    progressBox.destroy();
                    loadingText.destroy();
                    percentText.destroy();
                    assetText.destroy();
                }
            });
        });
    }

    loadBlockSprites() {
        const blockSize = 64;
        const blockTypes = [
            { key: 'stone', color: 0x808080, hasPattern: true },
            { key: 'water', color: 0x0000FF, hasPattern: true },
            { key: 'lava', color: 0xFF4500, hasPattern: true },
            { key: 'soil', color: 0x8B4513, hasPattern: true },
            { key: 'tree', color: 0x006400, hasPattern: true },
            { key: 'leaf', color: 0x90EE90, hasPattern: true },
            { key: 'glass', color: 0xADD8E6, hasPattern: false, alpha: 0.7 },
            { key: 'sand', color: 0xF4A460, hasPattern: true }
        ];

        blockTypes.forEach(block => {
            const graphics = this.add.graphics();
            const alpha = block.alpha || 1;
            
            graphics.fillStyle(block.color, alpha);
            graphics.fillRect(0, 0, blockSize, blockSize);
            
            graphics.lineStyle(2, 0xFFFFFF, 0.8);
            graphics.strokeRect(0, 0, blockSize, blockSize);
            
            if (block.hasPattern) {
                this.addBlockPattern(graphics, block.key, blockSize, block.color);
            }
            
            graphics.generateTexture(block.key, blockSize, blockSize);
            graphics.destroy();

            if (['water', 'lava'].includes(block.key)) {
                const flowGraphics = this.add.graphics();
                flowGraphics.fillStyle(block.color, alpha * 0.8);
                flowGraphics.fillRect(0, 0, blockSize, blockSize);
                flowGraphics.lineStyle(2, 0xFFFFFF, 0.8);
                flowGraphics.strokeRect(0, 0, blockSize, blockSize);
                
                this.addFlowPattern(flowGraphics, block.key, blockSize, block.color);
                
                flowGraphics.generateTexture(`${block.key}_flow`, blockSize, blockSize);
                flowGraphics.destroy();
            }
        });
    }

    addBlockPattern(graphics, type, size, color) {
        const patternSize = size / 4;
        
        switch(type) {
            case 'stone':
                graphics.lineStyle(1, 0x606060, 0.5);
                for (let i = 1; i < 4; i++) {
                    graphics.beginPath();
                    graphics.moveTo(patternSize*i, 0);
                    graphics.lineTo(patternSize*i, size);
                    graphics.closePath();
                    graphics.stroke();
                    
                    graphics.beginPath();
                    graphics.moveTo(0, patternSize*i);
                    graphics.lineTo(size, patternSize*i);
                    graphics.closePath();
                    graphics.stroke();
                }
                break;
                
            case 'water':
                graphics.lineStyle(2, 0x87CEFA, 0.7);
                this.drawWave(graphics, size, 3);
                break;
                
            case 'lava':
                graphics.lineStyle(2, 0xFFFF00, 0.5);
                this.drawSawtooth(graphics, size, 3);
                break;
                
            case 'soil':
                graphics.fillStyle(0x6B3E26, 0.6);
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        graphics.beginPath();
                        graphics.arc(
                            (i+1)*size/4, 
                            (j+1)*size/4, 
                            size/20,
                            0,
                            Math.PI * 2
                        );
                        graphics.closePath();
                        graphics.fill();
                    }
                }
                break;
                
            case 'tree':
                graphics.lineStyle(1, 0x003300, 0.7);
                const center = size / 2;
                for (let i = 1; i < 3; i++) {
                    graphics.beginPath();
                    graphics.arc(center, center, i*size/8, 0, Math.PI * 2);
                    graphics.closePath();
                    graphics.stroke();
                }
                break;
                
            case 'leaf':
                graphics.lineStyle(1, 0x008000, 0.6);
                graphics.beginPath();
                graphics.moveTo(size/2, 0);
                graphics.lineTo(size/2, size);
                graphics.closePath();
                graphics.stroke();
                
                for (let i = 1; i < 4; i++) {
                    const y = i * size/5;
                    graphics.beginPath();
                    graphics.moveTo(size/2, y);
                    graphics.lineTo(size/4, y - size/10);
                    graphics.closePath();
                    graphics.stroke();
                    
                    graphics.beginPath();
                    graphics.moveTo(size/2, y);
                    graphics.lineTo(size*3/4, y - size/10);
                    graphics.closePath();
                    graphics.stroke();
                }
                break;
                
            case 'sand':
                graphics.lineStyle(1, 0xDEB887, 0.6);
                for (let i = 0; i < 10; i++) {
                    const x = Phaser.Math.Between(5, size-5);
                    const y = Phaser.Math.Between(5, size-5);
                    const length = Phaser.Math.Between(3, 8);
                    const angle = Phaser.Math.Between(0, 180) * Math.PI / 180;
                    
                    graphics.beginPath();
                    graphics.moveTo(x, y);
                    graphics.lineTo(
                        x + Math.cos(angle) * length,
                        y + Math.sin(angle) * length
                    );
                    graphics.closePath();
                    graphics.stroke();
                }
                break;
        }
    }

    addFlowPattern(graphics, type, size) {
        if (type === 'water') {
            graphics.lineStyle(2, 0x87CEFA, 0.5);
            this.drawWave(graphics, size, 2, size/8);
        } else if (type === 'lava') {
            graphics.lineStyle(2, 0xFFFF00, 0.4);
            this.drawSawtooth(graphics, size, 2, size/8);
        }
    }

    // 完全用线段模拟波浪，不使用quadraticCurveTo
    drawWave(graphics, width, count, amplitude = null) {
        amplitude = amplitude || width/10;
        const height = width;
        const segmentWidth = width / (count * 8); // 细分线段
        
        graphics.beginPath();
        graphics.moveTo(0, height/2);
        
        // 用多个短线段模拟波浪
        for (let i = 0; i < count * 2; i++) {
            const phase = i % 2 === 0 ? -1 : 1; // 交替上下
            for (let j = 0; j < 4; j++) { // 每个波浪分4段
                const x = i * 4 * segmentWidth + j * segmentWidth;
                const progress = j / 4; // 0到1的进度
                // 用正弦函数计算Y坐标模拟曲线
                const y = height/2 + phase * amplitude * Math.sin(progress * Math.PI);
                graphics.lineTo(x, y);
            }
        }
        
        graphics.stroke();
        graphics.closePath();
    }

    // 锯齿线绘制（仅使用基础线段）
    drawSawtooth(graphics, width, count, amplitude = null) {
        amplitude = amplitude || width/10;
        const height = width;
        const segmentWidth = width / (count * 2);
        
        graphics.beginPath();
        graphics.moveTo(0, height/2);
        
        for (let i = 0; i < count; i++) {
            const startX = i * 2 * segmentWidth;
            // 绘制锯齿（仅使用lineTo）
            graphics.lineTo(startX + segmentWidth, height/2 - amplitude);
            graphics.lineTo(startX + 2*segmentWidth, height/2);
        }
        
        graphics.stroke();
        graphics.closePath();
    }

    loadUIAssets() {
        const graphics = this.add.graphics();
        
        // 暂停按钮
        graphics.lineStyle(2, 0xFFFFFF, 1);
        graphics.fillStyle(0x333333, 1);
        graphics.fillRoundedRect(0, 0, 32, 32, 4);
        graphics.strokeRoundedRect(0, 0, 32, 32, 4);
        
        graphics.fillStyle(0xFFFFFF, 1);
        graphics.fillRect(8, 8, 6, 16);
        graphics.fillRect(18, 8, 6, 16);
        
        graphics.generateTexture('pause_button', 32, 32);
        graphics.clear();
        
        // 播放按钮
        graphics.lineStyle(2, 0xFFFFFF, 1);
        graphics.fillStyle(0x333333, 1);
        graphics.fillRoundedRect(0, 0, 32, 32, 4);
        graphics.strokeRoundedRect(0, 0, 32, 32, 4);
        
        graphics.fillStyle(0xFFFFFF, 1);
        graphics.beginPath();
        graphics.moveTo(8, 8);
        graphics.lineTo(8, 24);
        graphics.lineTo(24, 16);
        graphics.closePath();
        graphics.fill();
        
        graphics.generateTexture('play_button', 32, 32);
        graphics.clear();
        
        // 背景纹理
        graphics.fillStyle(0x1a1a2e, 1);
        graphics.fillRect(0, 0, 100, 100);
        graphics.generateTexture('background', 100, 100);
        
        graphics.destroy();
    }

    loadAudioAssets() {
        // 空实现，避免未加载音效导致的错误
    }

    createAnimations() {
        this.anims.create({
            key: 'water_flow',
            frames: [
                { key: 'water' },
                { key: 'water_flow' }
            ],
            frameRate: 3,
            repeat: -1
        });

        this.anims.create({
            key: 'lava_flow',
            frames: [
                { key: 'lava' },
                { key: 'lava_flow' }
            ],
            frameRate: 5,
            repeat: -1
        });
    }

    initGameData() {
        if (!localStorage.getItem('gameData')) {
            const initialData = {
                highScore: 0,
                coins: 0,
                unlockedLevels: 1,
                inventory: {
                    bomb: 0,
                    patch: 0
                }
            };
            localStorage.setItem('gameData', JSON.stringify(initialData));
        }
    }
}

export default BootScene;
