//=============================================================================
// AppearanceParts.js
//=============================================================================

/*:
 * @plugindesc 外貌部件系统 v1.0.5 (二次确认版)
 * @author YourName
 *
 * @param upperFaceVar
 * @desc 存储上半脸积分的变量ID
 * @default 11
 *
 * @param lowerFaceVar
 * @desc 存储下半脸积分的变量ID
 * @default 12
 *
 * @param hairVar
 * @desc 存储发型积分的变量ID
 * @default 14
 *
 * @param upperFaceIdVar
 * @desc 存储上半脸部件ID的变量ID
 * @default 100
 *
 * @param lowerFaceIdVar
 * @desc 存储下半脸部件ID的变量ID
 * @default 101
 *
 * @param hairIdVar
 * @desc 存储发型部件ID的变量ID
 * @default 103
 *
 * @param costItemId
 * @desc 消耗物品的ID
 * @default 40
 *
 * @param confirmText
 * @desc 确认覆盖时的提示文本
 * @default 是否确定覆盖当前外貌？
 * 
 * @param defaultFaceFile
 * @desc 默认脸图文件名（放在img/faces/parts/目录下）
 * @default DefaultFace
 *
 * @help AppearanceParts.js
 * 
 * 外貌部件系统 v1.0.5 (二次确认版)
 * 
 * 功能：
 * - 外貌部件预览和应用系统
 * - 消耗物品更换外貌部件
 * - 图片预览功能
 * - 双变量存储：积分值+部件ID
 * - 二次确认功能
 * 
 * 脚本调用方法：
 * // 添加部件数据（推荐方式）
 * AppearanceParts.addPartData("华丽眼睛", "upperFace", 1, 15, "1", 0, 21);
 * 
 * // 使用外貌部件（通过物品ID）
 * AppearanceParts.usePartItem(21);
 * 
 * 插件命令：
 * AppearanceParts addPart 华丽眼睛 upperFace 1 15 1 0 21
 * AppearanceParts useItem 21
 */

(function() {
    'use strict';
    
    var parameters = PluginManager.parameters('AppearanceParts');
    var upperFaceVar = Number(parameters['upperFaceVar'] || 11);
    var lowerFaceVar = Number(parameters['lowerFaceVar'] || 12);
    var hairVar = Number(parameters['hairVar'] || 14);
    var upperFaceIdVar = Number(parameters['upperFaceIdVar'] || 100);
    var lowerFaceIdVar = Number(parameters['lowerFaceIdVar'] || 101);
    var hairIdVar = Number(parameters['hairIdVar'] || 103);
    var costItemId = Number(parameters['costItemId'] || 40);
    var confirmText = parameters['confirmText'] || '是否确定覆盖当前外貌？';
    var defaultFaceFile = parameters['defaultFaceFile'] || 'DefaultFace';

    // 外貌部件数据库
    var appearancePartsData = {};
    
    // 暴露到全局用于调试
    window.appearancePartsData = appearancePartsData;

    // 根据道具ID查找部件数据
    function getPartByItemId(itemId) {
        for (var partName in appearancePartsData) {
            if (appearancePartsData[partName].itemId === itemId) {
                return {
                    name: partName,
                    data: appearancePartsData[partName]
                };
            }
        }
        return null;
    }

    // 插件命令处理
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'AppearanceParts') {
            try {
                switch (args[0]) {
                    case 'useItem':
                        AppearanceParts.usePartItem(Number(args[1]));
                        break;
                    case 'addPart':
                        AppearanceParts.addPartData(args[1], args[2], Number(args[3]), Number(args[4]), args[5], Number(args[6]), Number(args[7]));
                        break;
                }
            } catch (e) {
                console.error('AppearanceParts 插件命令错误:', e);
            }
        }
    };

    // 主要功能对象
    window.AppearanceParts = {
        
        // 动态添加部件数据
        addPartData: function(partName, type, partId, points, imageFile, cost, itemId) {
            try {
                appearancePartsData[partName] = {
                    id: partId,
                    type: type,
                    points: points,
                    imageFile: imageFile,
                    cost: cost,
                    itemId: itemId
                };
                console.log('添加部件数据: ' + partName + ' - 道具ID:' + itemId);
            } catch (e) {
                console.error('添加部件数据失败:', e);
            }
        },
        
        // 通过物品ID使用外貌部件
        usePartItem: function(itemId) {
            try {
                var partInfo = getPartByItemId(itemId);
                if (!partInfo) {
                    console.warn('未找到对应的外貌部件，物品ID: ' + itemId);
                    $gameMessage.add('未找到对应的外貌部件！');
                    return;
                }
                
                // 检查是否有足够的消耗物品
                var cost = partInfo.data.cost || 0;
                if (cost > 0 && this.getCostItemCount() < cost) {
                    $gameMessage.add('材料不足！需要 ' + cost + ' 个材料。');
                    return;
                }
                
                // 打开预览界面
                SceneManager.push(Scene_AppearancePreview);
                // 存储预览数据到临时变量
                $gameTemp._previewPartName = partInfo.name;
                $gameTemp._previewPartData = partInfo.data;
                
            } catch (e) {
                console.error('使用部件失败:', e);
                $gameMessage.add('部件使用失败！');
            }
        },
        
        // 应用部件到游戏数据
        applyPart: function(partName, partData) {
            try {
                if (!partData) {
                    console.warn('部件数据为空');
                    return;
                }
                
                var varId, idVarId;
                
                switch (partData.type) {
                    case "upperFace":
                        varId = upperFaceVar;
                        idVarId = upperFaceIdVar;
                        break;
                    case "lowerFace":
                        varId = lowerFaceVar;
                        idVarId = lowerFaceIdVar;
                        break;
                    case "hair":
                        varId = hairVar;
                        idVarId = hairIdVar;
                        break;
                    default:
                        console.warn('未知的部件类型: ' + partData.type);
                        return;
                }
                
                // 更新积分和部件ID
                $gameVariables.setValue(varId, partData.points);
                $gameVariables.setValue(idVarId, partData.id);
                
                // 扣除消耗物品
                var cost = partData.cost || 0;
                if (cost > 0 && $dataItems[partData.itemId]) {
                    $gameParty.loseItem($dataItems[partData.itemId], cost);
                }
                
                console.log('应用外貌部件: ' + partName + ', 积分: ' + partData.points + ', ID: ' + partData.id);
            } catch (e) {
                console.error('应用部件失败:', e);
            }
        },
        
        // 获取当前拥有的消耗物品数量
        getCostItemCount: function() {
            try {
                if ($dataItems[costItemId]) {
                    return $gameParty.numItems($dataItems[costItemId]);
                }
                return 0;
            } catch (e) {
                console.error('获取道具数量失败:', e);
                return 0;
            }
        },

        // 获取当前脸部状态
    getCurrentFaceState: function() {
        return {
            upperFace: $gameVariables.value(upperFaceIdVar) || 0,
            lowerFace: $gameVariables.value(lowerFaceIdVar) || 0,
            hair: $gameVariables.value(hairIdVar) || 0
        };
    }

        
    };

    // 预览场景
    function Scene_AppearancePreview() {
        this.initialize.apply(this, arguments);
    }

    Scene_AppearancePreview.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_AppearancePreview.prototype.constructor = Scene_AppearancePreview;

    Scene_AppearancePreview.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
        this._previewPartName = '';
        this._previewPartData = null;
    };

    Scene_AppearancePreview.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        
        // 从临时数据获取预览信息
        if ($gameTemp._previewPartName && $gameTemp._previewPartData) {
            this._previewPartName = $gameTemp._previewPartName;
            this._previewPartData = $gameTemp._previewPartData;
            // 清除临时数据
            $gameTemp._previewPartName = null;
            $gameTemp._previewPartData = null;
        } else {
            // 如果没有数据，直接返回
            this.popScene();
            return;
        }
        
        this.createPreviewSprite();
        this.createInfoWindow();
        this.createCommandWindow();
        this.createConfirmWindow();
    };

   Scene_AppearancePreview.prototype.createPreviewSprite = function() {
    // 创建正方形的预览背景
    this._previewBackground = new Sprite();
    this._previewBackground.x = Graphics.boxWidth / 2;
    this._previewBackground.y = 150;
    this._previewBackground.anchor.x = 0.5;
    this._previewBackground.anchor.y = 0.5;
    
    // 创建正方形背景（200x200）
    var bgBitmap = new Bitmap(200, 200);
    bgBitmap.fillAll('rgba(50, 50, 50, 0.8)');
    // 手动绘制边框
    bgBitmap.fillRect(0, 0, 200, 2, 'rgba(255, 255, 255, 0.3)');
    bgBitmap.fillRect(0, 0, 2, 200, 'rgba(255, 255, 255, 0.3)');
    bgBitmap.fillRect(198, 0, 2, 200, 'rgba(255, 255, 255, 0.3)');
    bgBitmap.fillRect(0, 198, 200, 2, 'rgba(255, 255, 255, 0.3)');
    this._previewBackground.bitmap = bgBitmap;
    this.addChild(this._previewBackground);
    
    // 获取当前脸部状态
    var currentState = AppearanceParts.getCurrentFaceState();
    
    // 如果有预览部件，替换对应部分
    if (this._previewPartData) {
        currentState[this._previewPartData.type] = this._previewPartData.id;
    }
    
    // 绘制复合脸图
    this.drawCompositeFace(currentState);
};

  Scene_AppearancePreview.prototype.drawCompositeFace = function(faceState) {
    // 创建脸图容器
    this._faceContainer = new Sprite();
    this._faceContainer.x = Graphics.boxWidth / 2;
    this._faceContainer.y = 150;
    this._faceContainer.anchor.x = 0.5;
    this._faceContainer.anchor.y = 0.5;
    
    var self = this;
    
    // 首先绘制默认脸图作为底层背景
    var defaultFaceSprite = new Sprite();
    defaultFaceSprite.anchor.x = 0.5; // 居中锚点
    defaultFaceSprite.anchor.y = 0.5; // 居中锚点
    defaultFaceSprite.x = 0; // 相对于容器的位置
    defaultFaceSprite.y = 0; // 相对于容器的位置
    
    try {
        defaultFaceSprite.bitmap = ImageManager.loadBitmap('img/faces/parts/', defaultFaceFile);
        this._faceContainer.addChild(defaultFaceSprite);
        
        if (!defaultFaceSprite.bitmap.isReady()) {
            defaultFaceSprite.bitmap.addLoadListener(function() {
                if (defaultFaceSprite.bitmap.isError()) {
                    console.warn('无法加载默认脸图: ' + defaultFaceFile);
                }
            });
        }
    } catch (e) {
        console.warn('默认脸图加载异常: ' + defaultFaceFile, e);
    }
    
    // 然后绘制各个部件
    var layers = [
        { type: 'lowerFace', id: faceState.lowerFace, folder: 'lower_face' },
        { type: 'upperFace', id: faceState.upperFace, folder: 'upper_face' },
        { type: 'hair', id: faceState.hair, folder: 'hair' }
    ];
    
    layers.forEach(function(layer) {
        var sprite = new Sprite();
        sprite.anchor.x = 0.5; // 居中锚点
        sprite.anchor.y = 0.5; // 居中锚点
        sprite.x = 0; // 相对于容器中心
        sprite.y = 0; // 相对于容器中心
        
        var fileName = layer.id.toString();
        
        try {
            sprite.bitmap = ImageManager.loadBitmap('img/faces/parts/' + layer.folder + '/', fileName);
            
            if (sprite.bitmap.isReady()) {
                self._faceContainer.addChild(sprite);
            } else {
                sprite.bitmap.addLoadListener(function() {
                    if (!sprite.bitmap.isError()) {
                        self._faceContainer.addChild(sprite);
                    } else {
                        console.warn('无法加载部件图片: ' + layer.folder + '/' + fileName);
                    }
                });
            }
        } catch (e) {
            console.warn('部件图片加载异常: ' + layer.folder + '/' + fileName, e);
        }
    });
    
    this.addChild(this._faceContainer);
};

    Scene_AppearancePreview.prototype.createInfoWindow = function() {
        this._infoWindow = new Window_AppearanceInfo();
        this._infoWindow.x = (Graphics.boxWidth - this._infoWindow.width) / 2;
        this._infoWindow.y = 280;
        
        // 显示部件信息
        if (this._previewPartName && this._previewPartData) {
            this._infoWindow.setupInfo(this._previewPartName, this._previewPartData);
        }
        
        this.addWindow(this._infoWindow);
    };

    Scene_AppearancePreview.prototype.createCommandWindow = function() {
        this._commandWindow = new Window_AppearanceCommand();
        this._commandWindow.x = (Graphics.boxWidth - this._commandWindow.width) / 2;
        this._commandWindow.y = 430;
        
        // 设置部件数据用于启用/禁用确认按钮
        if (this._previewPartData) {
            this._commandWindow.setPartData(this._previewPartData);
        }
        
        this._commandWindow.setHandler('confirm', this.onConfirm.bind(this));
        this._commandWindow.setHandler('cancel', this.onCancel.bind(this));
        this.addWindow(this._commandWindow);
    };

    Scene_AppearancePreview.prototype.createConfirmWindow = function() {
        this._confirmWindow = new Window_AppearanceConfirm();
        this._confirmWindow.setHandler('ok', this.onConfirmOk.bind(this));
        this._confirmWindow.setHandler('cancel', this.onConfirmCancel.bind(this));
        this.addWindow(this._confirmWindow);
        
        // 确保确认窗口在最顶层
        this._confirmWindow.z = 1000;
    };

    Scene_AppearancePreview.prototype.onConfirm = function() {
        // 设置确认窗口的部件信息
        this._confirmWindow.setPartInfo(this._previewPartName, this._previewPartData);
        
        // 显示确认窗口，并确保在最顶层
        this._confirmWindow.open();
        this._confirmWindow.activate();
        this._confirmWindow.select(0);
        
        // 将确认窗口移到最顶层
        this.removeChild(this._confirmWindow);
        this.addChild(this._confirmWindow);
        
        // 禁用命令窗口
        this._commandWindow.deactivate();
    };

    Scene_AppearancePreview.prototype.onConfirmOk = function() {
        // 用户确认，应用部件
        if (this._previewPartName && this._previewPartData) {
            AppearanceParts.applyPart(this._previewPartName, this._previewPartData);
            $gameMessage.add('外貌部件已更换！');
        }
        this.popScene();
    };

    Scene_AppearancePreview.prototype.onConfirmCancel = function() {
        // 用户取消，关闭确认窗口，重新激活命令窗口
        this._confirmWindow.close();
        this._confirmWindow.deactivate();
        this._commandWindow.activate();
    };

    Scene_AppearancePreview.prototype.onCancel = function() {
        this.popScene();
    };

    // 信息窗口
    function Window_AppearanceInfo() {
        this.initialize.apply(this, arguments);
    }

    Window_AppearanceInfo.prototype = Object.create(Window_Base.prototype);
    Window_AppearanceInfo.prototype.constructor = Window_AppearanceInfo;

    Window_AppearanceInfo.prototype.initialize = function() {
        var width = 200;
        var height = 120;
        Window_Base.prototype.initialize.call(this, 0, 0, width, height);
    };

    Window_AppearanceInfo.prototype.setupInfo = function(partName, partData) {
        this.contents.clear();
        
        if (!partData) {
            this.drawText('数据错误', 0, 0, this.contentsWidth(), 'center');
            return;
        }
        
        // 获取部件类型名称
        var typeName = '';
        switch (partData.type) {
            case 'upperFace':
                typeName = '上半脸';
                break;
            case 'lowerFace':
                typeName = '下半脸';
                break;
            case 'hair':
                typeName = '发型';
                break;
            default:
                typeName = '未知';
                break;
        }
        
        var y = 0;
        var lineHeight = 20;
        
        // 显示部件名称
        this.resetTextColor();
        this.contents.fontSize = 18;
        this.drawText(partName || '未知部件', 0, y, this.contentsWidth(), 'center');
        y += lineHeight + 10;
        
        // 显示[类型]值：XX
        this.contents.fontSize = 16;
        var pointsText = '[' + typeName + ']值：' + (partData.points || 0);
        this.drawText(pointsText, 0, y, this.contentsWidth(), 'center');
        y += lineHeight;
        
        // 显示需要δ元素：X/Y
        var ownCount = AppearanceParts.getCostItemCount();
        var needCount = partData.cost || 0;
        var itemName = ($dataItems[costItemId] && $dataItems[costItemId].name) || 'δ元素';
        
        var costText = '需要' + itemName + '：' + ownCount + '/' + needCount;
        
        // 根据材料是否足够设置颜色
        if (needCount === 0) {
            this.resetTextColor();
        } else if (ownCount >= needCount) {
            this.changeTextColor(this.textColor(3)); // 绿色
        } else {
            this.changeTextColor(this.deathColor()); // 红色
        }
        
        this.drawText(costText, 0, y, this.contentsWidth(), 'center');
        this.resetTextColor();
        
        // 重置字体大小
        this.contents.fontSize = this.standardFontSize();
    };

    // 命令窗口
    function Window_AppearanceCommand() {
        this.initialize.apply(this, arguments);
    }

    Window_AppearanceCommand.prototype = Object.create(Window_Command.prototype);
    Window_AppearanceCommand.prototype.constructor = Window_AppearanceCommand;

    Window_AppearanceCommand.prototype.initialize = function() {
        this._partData = null;
        Window_Command.prototype.initialize.call(this, 0, 0);
        this.selectLast();
    };

    Window_AppearanceCommand.prototype.windowWidth = function() {
        return 140;
    };

    Window_AppearanceCommand.prototype.itemHeight = function() {
        return 32;
    };

    Window_AppearanceCommand.prototype.standardFontSize = function() {
        return 16;
    };

    Window_AppearanceCommand.prototype.drawItem = function(index) {
        var rect = this.itemRect(index);
        var align = this.itemTextAlign();
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        
        this.contents.fontSize = 16;
        this.drawText(this.commandName(index), rect.x, rect.y, rect.width, 'center');
        
        this.contents._makeFontNameText = function() {
            return (this.fontItalic ? 'Italic ' : '') +
                   this.fontSize + 'px ' + this.fontFace;
        };
    };

    Window_AppearanceCommand.prototype.makeCommandList = function() {
        this.addCommand('确认', 'confirm', this.isConfirmEnabled());
        this.addCommand('取消', 'cancel', true);
    };

    Window_AppearanceCommand.prototype.setPartData = function(partData) {
        this._partData = partData;
        this.refresh();
    };

    Window_AppearanceCommand.prototype.isConfirmEnabled = function() {
        if (!this._partData) return false;
        var cost = this._partData.cost || 0;
        if (cost === 0) return true;
        return AppearanceParts.getCostItemCount() >= cost;
    };

    Window_AppearanceCommand.prototype.selectLast = function() {
        this.select(0);
    };

    // 确认窗口
    function Window_AppearanceConfirm() {
        this.initialize.apply(this, arguments);
    }

    Window_AppearanceConfirm.prototype = Object.create(Window_Command.prototype);
    Window_AppearanceConfirm.prototype.constructor = Window_AppearanceConfirm;

    Window_AppearanceConfirm.prototype.initialize = function() {
        this._partData = null;
        this._partName = '';
        this._textHeight = 0; // 记录文字占用的高度
        Window_Command.prototype.initialize.call(this, 0, 0);
        this.openness = 0;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = (Graphics.boxHeight - this.height) / 2;
    };

    Window_AppearanceConfirm.prototype.windowWidth = function() {
        return 500;
    };

    Window_AppearanceConfirm.prototype.windowHeight = function() {
        return this.fittingHeight(6);
    };

    Window_AppearanceConfirm.prototype.makeCommandList = function() {
        this.addCommand('确定', 'ok');
        this.addCommand('取消', 'cancel');
    };

    Window_AppearanceConfirm.prototype.setPartInfo = function(partName, partData) {
        this._partName = partName;
        this._partData = partData;
        this.refresh();
    };

    // 重写itemRect方法来调整选项位置
    Window_AppearanceConfirm.prototype.itemRect = function(index) {
        var rect = Window_Command.prototype.itemRect.call(this, index);
        // 向下偏移，为提示文字留出空间
        rect.y += this.lineHeight() * 3 + 20; // 3行文字 + 额外间距
        return rect;
    };

    // 重写文本对齐方式，让选项居中
    Window_AppearanceConfirm.prototype.itemTextAlign = function() {
        return 'center';
    };

    // 重写numVisibleRows来调整窗口内容区域
    Window_AppearanceConfirm.prototype.numVisibleRows = function() {
        return 6; // 3行文字 + 2行选项 + 1行间距
    };

    Window_AppearanceConfirm.prototype.refresh = function() {
        this.contents.clear();
        
        if (this._partData) {
            var y = 0;
            var lineHeight = this.lineHeight();
            
            // 获取部件类型名称
            var typeName = '';
            switch (this._partData.type) {
                case 'upperFace':
                    typeName = '上半脸';
                    break;
                case 'lowerFace':
                    typeName = '下半脸';
                    break;
                case 'hair':
                    typeName = '发型';
                    break;
                default:
                    typeName = '未知';
                    break;
            }
            
            // 获取消耗物品名称
            var itemName = ($dataItems[costItemId] && $dataItems[costItemId].name) || 'δ元素';
            var cost = this._partData.cost || 0;
            var points = this._partData.points || 0;
            
            // 构建提示文本
            var confirmMsg = '你确定要修改外貌了吗？';
            this.drawText(confirmMsg, 0, y, this.contentsWidth(), 'center');
            y += lineHeight;
            
            if (cost > 0) {
                var costMsg = '这将消耗你' + itemName + ' x' + cost + '，';
                this.drawText(costMsg, 0, y, this.contentsWidth(), 'center');
                y += lineHeight;
            }
            
            var pointsMsg = '[' + typeName + ']积分将被覆盖为' + points + '。';
            this.drawText(pointsMsg, 0, y, this.contentsWidth(), 'center');
            
            // 记录文字占用的高度
            this._textHeight = y + lineHeight + 20;
        }
        
        // 绘制选项，使用正确的位置
        for (var i = 0; i < this.maxItems(); i++) {
            this.drawItem(i);
        }
    };

    // 将Scene_AppearancePreview设为全局可访问
    window.Scene_AppearancePreview = Scene_AppearancePreview;

})();