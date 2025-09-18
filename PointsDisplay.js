//=============================================================================
// PointsDisplay.js
//=============================================================================

/*:
 * @plugindesc 积分展示系统 v1.1.0
 * @author YourName
 *
 * @param appearanceVar
 * @desc 存储外貌总积分的变量ID
 * @default 1
 *
 * @param wealthVar
 * @desc 存储财富积分的变量ID
 * @default 2
 *
 * @param powerVar
 * @desc 存储力量总积分的变量ID
 * @default 3
 *
 * @param upperFaceVar
 * @desc 存储上半脸积分的变量ID
 * @default 11
 *
 * @param lowerFaceVar
 * @desc 存储下半脸积分的变量ID
 * @default 12
 *
 * @param bodyVar
 * @desc 存储身材积分的变量ID
 * @default 13
 *
 * @param hairVar
 * @desc 存储发型积分的变量ID
 * @default 14
 *
 * @param clothingVar
 * @desc 存储着装积分的变量ID
 * @default 15
 *
 * @param forceVar
 * @desc 存储武力积分的变量ID
 * @default 31
 *
 * @param intelligenceVar
 * @desc 存储智力积分的变量ID
 * @default 32
 *
 * @param authorityVar
 * @desc 存储权力积分的变量ID
 * @default 33
 *
 * @param iconSetFile
 * @desc 存放图标的图片文件名（放在img/system/目录下）
 * @default PointsIcons
 *
 * @param appearanceIcon
 * @desc 外貌的图标索引（0-based）
 * @default 0
 *
 * @param wealthIcon
 * @desc 财富的图标索引（0-based）
 * @default 1
 *
 * @param powerIcon
 * @desc 力量的图标索引（0-based）
 * @default 2
 *
 * @param upperFaceIcon
 * @desc 上半脸的图标索引（0-based）
 * @default 3
 *
 * @param lowerFaceIcon
 * @desc 下半脸的图标索引（0-based）
 * @default 4
 *
 * @param bodyIcon
 * @desc 身材的图标索引（0-based）
 * @default 5
 *
 * @param hairIcon
 * @desc 发型的图标索引（0-based）
 * @default 6
 *
 * @param clothingIcon
 * @desc 着装的图标索引（0-based）
 * @default 7
 *
 * @param forceIcon
 * @desc 武力的图标索引（0-based）
 * @default 8
 *
 * @param intelligenceIcon
 * @desc 智力的图标索引（0-based）
 * @default 9
 *
 * @param authorityIcon
 * @desc 权力的图标索引（0-based）
 * @default 10
 *
 * @help PointsDisplay.js
 * 
 * 积分展示系统 v1.1.0
 * 
 * 功能：
 * - 展示三大分类积分：外貌、财富、力量
 * - 支持子分类详细查看
 * - 精简美观的界面设计
 * - 自定义图标支持
 * - 可通过脚本或插件命令调用
 * 
 * 脚本调用方法：
 * SceneManager.push(Scene_PointsDisplay);
 * 
 * 插件命令：
 * PointsDisplay open
 * 
 * 图标设置说明：
 * 1. 在img/system/目录下放置你的图标文件（如PointsIcons.png）
 * 2. 图标文件应该是32x32像素的图标网格排列
 * 3. 设置对应的图标索引（从0开始计算）
 * 
 * 注意事项：
 * - 请确保设置了正确的变量ID
 * - 外貌和力量的总积分会自动计算子分类之和
 * - 如果图标文件不存在，将显示默认文字
 */

(function() {
    'use strict';
    
    var parameters = PluginManager.parameters('PointsDisplay');
    var appearanceVar = Number(parameters['appearanceVar'] || 1);
    var wealthVar = Number(parameters['wealthVar'] || 2);
    var powerVar = Number(parameters['powerVar'] || 3);
    var upperFaceVar = Number(parameters['upperFaceVar'] || 11);
    var lowerFaceVar = Number(parameters['lowerFaceVar'] || 12);
    var bodyVar = Number(parameters['bodyVar'] || 13);
    var hairVar = Number(parameters['hairVar'] || 14);
    var clothingVar = Number(parameters['clothingVar'] || 15);
    var forceVar = Number(parameters['forceVar'] || 31);
    var intelligenceVar = Number(parameters['intelligenceVar'] || 32);
    var authorityVar = Number(parameters['authorityVar'] || 33);
    
    // 图标相关参数
    var iconSetFile = parameters['iconSetFile'] || 'PointsIcons';
    var appearanceIcon = Number(parameters['appearanceIcon'] || 0);
    var wealthIcon = Number(parameters['wealthIcon'] || 1);
    var powerIcon = Number(parameters['powerIcon'] || 2);
    var upperFaceIcon = Number(parameters['upperFaceIcon'] || 3);
    var lowerFaceIcon = Number(parameters['lowerFaceIcon'] || 4);
    var bodyIcon = Number(parameters['bodyIcon'] || 5);
    var hairIcon = Number(parameters['hairIcon'] || 6);
    var clothingIcon = Number(parameters['clothingIcon'] || 7);
    var forceIcon = Number(parameters['forceIcon'] || 8);
    var intelligenceIcon = Number(parameters['intelligenceIcon'] || 9);
    var authorityIcon = Number(parameters['authorityIcon'] || 10);

    // 插件命令处理
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'PointsDisplay') {
            if (args[0] === 'open') {
                SceneManager.push(Scene_PointsDisplay);
            }
        }
    };

    // 积分数据管理
    window.PointsManager = {
        // 获取外貌总积分（自动计算）
        getAppearanceTotal: function() {
            return $gameVariables.value(upperFaceVar) + $gameVariables.value(lowerFaceVar) + 
                   $gameVariables.value(bodyVar) + $gameVariables.value(hairVar) + 
                   $gameVariables.value(clothingVar);
        },
        
        // 获取财富积分
        getWealth: function() {
            return $gameVariables.value(wealthVar);
        },
        
        // 获取力量总积分（自动计算）
        getPowerTotal: function() {
            return $gameVariables.value(forceVar) + $gameVariables.value(intelligenceVar) + 
                   $gameVariables.value(authorityVar);
        },
        
        // 获取外貌子分类
        getAppearanceDetails: function() {
            return {
                '上半脸': { value: $gameVariables.value(upperFaceVar), icon: upperFaceIcon },
                '下半脸': { value: $gameVariables.value(lowerFaceVar), icon: lowerFaceIcon },
                '身材': { value: $gameVariables.value(bodyVar), icon: bodyIcon },
                '发型': { value: $gameVariables.value(hairVar), icon: hairIcon },
                '着装': { value: $gameVariables.value(clothingVar), icon: clothingIcon }
            };
        },
        
        // 获取力量子分类
        getPowerDetails: function() {
            return {
                '武力': { value: $gameVariables.value(forceVar), icon: forceIcon },
                '智力': { value: $gameVariables.value(intelligenceVar), icon: intelligenceIcon },
                '权力': { value: $gameVariables.value(authorityVar), icon: authorityIcon }
            };
        }
    };

    // 自定义图标绘制函数
    Window_Base.prototype.drawPointsIcon = function(iconIndex, x, y) {
        var bitmap = ImageManager.loadSystem(iconSetFile);
        if (bitmap) {
            var self = this;
            if (bitmap.isReady()) {
                var pw = 32;
                var ph = 32;
                var iconsPerRow = Math.floor(bitmap.width / pw);
                var sx = (iconIndex % iconsPerRow) * pw;
                var sy = Math.floor(iconIndex / iconsPerRow) * ph;
                this.contents.blt(bitmap, sx, sy, pw, ph, x, y);
            } else {
                // 图片还在加载中，添加加载完成回调
                bitmap.addLoadListener(function() {
                    if (self.contents) {
                        var pw = 32;
                        var ph = 32;
                        var iconsPerRow = Math.floor(bitmap.width / pw);
                        var sx = (iconIndex % iconsPerRow) * pw;
                        var sy = Math.floor(iconIndex / iconsPerRow) * ph;
                        self.contents.blt(bitmap, sx, sy, pw, ph, x, y);
                    }
                });
            }
        }
    };

    // 主界面窗口 - 精简版
    function Window_PointsMain() {
        this.initialize.apply(this, arguments);
    }

    Window_PointsMain.prototype = Object.create(Window_Selectable.prototype);
    Window_PointsMain.prototype.constructor = Window_PointsMain;

    Window_PointsMain.prototype.initialize = function() {
        var width = 200;
        var height = 250;
        Window_Selectable.prototype.initialize.call(this, 0, 0, width, height);
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = (Graphics.boxHeight - this.height) / 2;
        this._iconBitmap = null;
        this.loadIcons();
        this.refresh();
        this.select(0);
        this.activate();
    };

    Window_PointsMain.prototype.loadIcons = function() {
        var self = this;
        this._iconBitmap = ImageManager.loadSystem(iconSetFile);
        if (this._iconBitmap) {
            this._iconBitmap.addLoadListener(function() {
                self.refresh();
            });
        }
    };

    Window_PointsMain.prototype.maxItems = function() {
        return 3;
    };

    Window_PointsMain.prototype.itemHeight = function() {
        return 48;
    };

    Window_PointsMain.prototype.drawItem = function(index) {
        var rect = this.itemRect(index);
        var categories = ['外貌', '财富', '力量'];
        var icons = [appearanceIcon, wealthIcon, powerIcon];
        var points = [
            PointsManager.getAppearanceTotal(),
            PointsManager.getWealth(),
            PointsManager.getPowerTotal()
        ];
        
        this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
        
        // 绘制图标
        if (this._iconBitmap && this._iconBitmap.isReady()) {
            this.drawPointsIcon(icons[index], rect.x + 4, rect.y + 8);
        }
        
        // 绘制分类名称
        this.resetTextColor();
        this.drawText(categories[index], rect.x + 40, rect.y + 8, 50, 'left');
        
        // 绘制数值（右对齐到窗口边缘）
        this.changeTextColor(this.systemColor());
        this.drawText(points[index].toString(), rect.x, rect.y + 8, rect.width - 8, 'right');
    };

    Window_PointsMain.prototype.drawAllItems = function() {
        Window_Selectable.prototype.drawAllItems.call(this);
        // 绘制总积分
        this.drawTotalPoints();
    };

    Window_PointsMain.prototype.drawTotalPoints = function() {
        var totalPoints = PointsManager.getAppearanceTotal() + 
                         PointsManager.getWealth() + 
                         PointsManager.getPowerTotal();
        
        var y = this.itemHeight() * 3 + 12;
        
        // 绘制分隔线
        this.contents.fillRect(8, y - 6, this.contentsWidth() - 16, 1, this.normalColor());
        
        // 绘制总积分标签
        this.resetTextColor();
        this.drawText('总积分', 8, y, 50, 'left');
        
        // 绘制总积分数值（右对齐到窗口边缘）
        this.resetTextColor();
        this.drawText(totalPoints.toString(), 0, y, this.contentsWidth() - 8, 'right');
    };

    Window_PointsMain.prototype.refresh = function() {
        this.contents.clear();
        this.drawAllItems();
    };

    Window_PointsMain.prototype.isOkEnabled = function() {
        return true;
    };

    // 详情窗口 - 精简版
    function Window_PointsDetail() {
        this.initialize.apply(this, arguments);
    }

    Window_PointsDetail.prototype = Object.create(Window_Selectable.prototype);
    Window_PointsDetail.prototype.constructor = Window_PointsDetail;

    Window_PointsDetail.prototype.initialize = function() {
        var width = 200;
        var height = 300;
        Window_Selectable.prototype.initialize.call(this, 0, 0, width, height);
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = (Graphics.boxHeight - this.height) / 2;
        this._category = 0;
        this._iconBitmap = null;
        this.loadIcons();
        this.refresh();
    };

    Window_PointsDetail.prototype.loadIcons = function() {
        var self = this;
        this._iconBitmap = ImageManager.loadSystem(iconSetFile);
        if (this._iconBitmap) {
            this._iconBitmap.addLoadListener(function() {
                self.refresh();
            });
        }
    };

    Window_PointsDetail.prototype.setCategory = function(category) {
        this._category = category;
        this.refresh();
        this.select(0);
    };

    Window_PointsDetail.prototype.maxItems = function() {
        if (this._category === 0) { // 外貌
            return 5;
        } else if (this._category === 1) { // 财富
            return 1;
        } else if (this._category === 2) { // 力量
            return 3;
        }
        return 0;
    };

    Window_PointsDetail.prototype.itemHeight = function() {
        return 48;
    };

    Window_PointsDetail.prototype.drawItem = function(index) {
        var rect = this.itemRect(index);
        
        if (this._category === 0) { // 外貌
            var details = PointsManager.getAppearanceDetails();
            var keys = Object.keys(details);
            var key = keys[index];
            var data = details[key];
            
            this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
            
            // 绘制图标
            if (this._iconBitmap && this._iconBitmap.isReady()) {
                this.drawPointsIcon(data.icon, rect.x + 4, rect.y + 8);
            }
            
            // 绘制分类名称
            this.resetTextColor();
            this.drawText(key, rect.x + 40, rect.y + 8, 50, 'left');
            
            // 绘制数值（右对齐到窗口边缘）
            this.changeTextColor(this.systemColor());
            this.drawText(data.value.toString(), rect.x, rect.y + 8, rect.width - 8, 'right');
            
        } else if (this._category === 1) { // 财富
            this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
            
            // 绘制图标
            if (this._iconBitmap && this._iconBitmap.isReady()) {
                this.drawPointsIcon(wealthIcon, rect.x + 4, rect.y + 8);
            }
            
            // 绘制说明文字
            this.resetTextColor();
            this.drawText('钱就是钱。', rect.x + 40, rect.y + 8, rect.width - 44, 'center');
            
        } else if (this._category === 2) { // 力量
            var details = PointsManager.getPowerDetails();
            var keys = Object.keys(details);
            var key = keys[index];
            var data = details[key];
            
            this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
            
            // 绘制图标
            if (this._iconBitmap && this._iconBitmap.isReady()) {
                this.drawPointsIcon(data.icon, rect.x + 4, rect.y + 8);
            }
            
            // 绘制分类名称
            this.resetTextColor();
            this.drawText(key, rect.x + 40, rect.y + 8, 50, 'left');
            
            // 绘制数值（右对齐到窗口边缘）
            this.changeTextColor(this.systemColor());
            this.drawText(data.value.toString(), rect.x, rect.y + 8, rect.width - 8, 'right');
        }
    };

    Window_PointsDetail.prototype.refresh = function() {
        this.contents.clear();
        for (var i = 0; i < this.maxItems(); i++) {
            this.drawItem(i);
        }
    };

    // 主场景
    function Scene_PointsDisplay() {
        this.initialize.apply(this, arguments);
    }

    Scene_PointsDisplay.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_PointsDisplay.prototype.constructor = Scene_PointsDisplay;

    Scene_PointsDisplay.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
    };

    Scene_PointsDisplay.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.createMainWindow();
        this.createDetailWindow();
        this._detailWindow.hide();
        this._detailWindow.deactivate();
    };

    Scene_PointsDisplay.prototype.createMainWindow = function() {
        this._mainWindow = new Window_PointsMain();
        this._mainWindow.setHandler('ok', this.onMainOk.bind(this));
        this._mainWindow.setHandler('cancel', this.onMainCancel.bind(this));
        this.addWindow(this._mainWindow);
    };

    Scene_PointsDisplay.prototype.createDetailWindow = function() {
        this._detailWindow = new Window_PointsDetail();
        this._detailWindow.setHandler('cancel', this.onDetailCancel.bind(this));
        this.addWindow(this._detailWindow);
    };

    Scene_PointsDisplay.prototype.onMainOk = function() {
        var index = this._mainWindow.index();
        this._detailWindow.setCategory(index);
        this._mainWindow.hide();
        this._mainWindow.deactivate();
        this._detailWindow.show();
        this._detailWindow.activate();
    };

    Scene_PointsDisplay.prototype.onMainCancel = function() {
        this.popScene();
    };

    Scene_PointsDisplay.prototype.onDetailCancel = function() {
        this._detailWindow.hide();
        this._detailWindow.deactivate();
        this._mainWindow.show();
        this._mainWindow.activate();
    };

    // 将Scene_PointsDisplay设为全局可访问
    window.Scene_PointsDisplay = Scene_PointsDisplay;

})();