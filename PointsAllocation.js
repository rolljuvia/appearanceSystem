//=============================================================================
// PointsAllocation.js
//=============================================================================

/*:
 * @plugindesc 积分分配系统 v1.0.0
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
 * @param wealthVar
 * @desc 存储财富积分的变量ID
 * @default 2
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
 * @param appearanceRatio
 * @desc 上半脸:下半脸:身材:发型:着装的分配比例，用逗号分隔
 * @default 3,1,3,2,1
 *
 * @help PointsAllocation.js
 * 
 * 积分分配系统 v1.0.0
 * 
 * 功能：
 * - 根据抽卡结果自动分配外貌、力量、财富积分
 * - 支持自定义分配比例
 * - 与积分显示系统完美联动
 * 
 * 脚本调用方法：
 * // 分配外貌积分（从变量ID=6读取）
 * PointsAllocator.allocateAppearanceFromVar();
 * 
 * // 分配力量积分（从变量ID=8读取）
 * PointsAllocator.allocatePowerFromVar();
 * 
 * // 分配财富积分（从变量ID=7读取）
 * PointsAllocator.allocateWealthFromVar();
 * 
 * // 一次性分配所有积分
 * PointsAllocator.allocateAllFromVars();
 * 
 * // 直接指定数值分配
 * PointsAllocator.allocateAppearance(30);
 * PointsAllocator.allocatePower(20);
 * PointsAllocator.allocateWealth(10);
 * PointsAllocator.allocateAll(30, 20, 10);
 * 
 * 插件命令：
 * PointsAllocation allocateAll
 * PointsAllocation allocateAppearance
 * PointsAllocation allocatePower
 * PointsAllocation allocateWealth
 * 
 * 分配规则：
 * - 外貌默认比例 3:1:3:2:1 (上半脸:下半脸:身材:发型:着装)
 * - 力量随机分配：从2成、3成、5成中随机分配给智力、武力、权力
 * - 财富直接分配，无需细分
 * 
 * 注意事项：
 * - 抽卡结果存储在变量ID 6(外貌)、7(财富)、8(力量)
 * - 分配后会自动更新到对应的详细变量中
 * - 确保变量ID设置正确
 */

(function() {
    'use strict';
    
    var parameters = PluginManager.parameters('PointsAllocation');
    var upperFaceVar = Number(parameters['upperFaceVar'] || 11);
    var lowerFaceVar = Number(parameters['lowerFaceVar'] || 12);
    var bodyVar = Number(parameters['bodyVar'] || 13);
    var hairVar = Number(parameters['hairVar'] || 14);
    var clothingVar = Number(parameters['clothingVar'] || 15);
    var wealthVar = Number(parameters['wealthVar'] || 2);
    var forceVar = Number(parameters['forceVar'] || 31);
    var intelligenceVar = Number(parameters['intelligenceVar'] || 32);
    var authorityVar = Number(parameters['authorityVar'] || 33);
    
    // 固定的抽卡结果变量ID
    var appearanceDrawVar = 6; // 外貌抽卡结果
    var wealthDrawVar = 7;     // 财富抽卡结果  
    var powerDrawVar = 8;      // 力量抽卡结果
    
    // 分配比例解析
    var appearanceRatio = parameters['appearanceRatio'].split(',').map(function(x) { 
        return parseInt(x.trim()); 
    });

    // 插件命令处理 - MV版本
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'PointsAllocation') {
            switch (args[0]) {
                case 'allocateAll':
                    PointsAllocator.allocateAllFromVars();
                    break;
                case 'allocateAppearance':
                    PointsAllocator.allocateAppearanceFromVar();
                    break;
                case 'allocatePower':
                    PointsAllocator.allocatePowerFromVar();
                    break;
                case 'allocateWealth':
                    PointsAllocator.allocateWealthFromVar();
                    break;
            }
        }
    };

    // 积分分配管理器
    window.PointsAllocator = {
        
        // 按比例分配积分的核心函数
        distributePoints: function(totalPoints, ratios) {
            var ratioSum = ratios.reduce(function(sum, ratio) { 
                return sum + ratio; 
            }, 0);
            var baseUnit = Math.floor(totalPoints / ratioSum);
            var remainder = totalPoints % ratioSum;
            
            var result = ratios.map(function(ratio) { 
                return ratio * baseUnit; 
            });
            
            // 将余数按比例分配给前几项
            for (var i = 0; i < remainder; i++) {
                var maxRatio = Math.max.apply(Math, ratios);
                var maxIndex = ratios.indexOf(maxRatio);
                var canAddMore = result.some(function(val, index) {
                    return val < ratios[index] * baseUnit + 1;
                });
                
                if (canAddMore) {
                    for (var j = 0; j < ratios.length; j++) {
                        if (result[j] < ratios[j] * baseUnit + 1) {
                            result[j]++;
                            break;
                        }
                    }
                } else {
                    result[i % result.length]++;
                }
            }
            
            return result;
        },
        
        // 随机分配2成、3成、5成给三个力量属性
        distributePowerPointsRandomly: function(totalPoints) {
            var portions = [0.2, 0.3, 0.5]; // 2成、3成、5成
            
            // 随机打乱数组，决定哪个属性分配到哪个比例
            var shuffledPortions = portions.slice().sort(function() { 
                return Math.random() - 0.5; 
            });
            
            // 计算每个属性的积分
            var result = shuffledPortions.map(function(portion) { 
                return Math.round(totalPoints * portion); 
            });
            
            // 处理由于四舍五入造成的总和偏差
            var currentSum = result.reduce(function(sum, val) { 
                return sum + val; 
            }, 0);
            var diff = totalPoints - currentSum;
            
            if (diff !== 0) {
                // 将差值分配给第一个属性
                result[0] += diff;
            }
            
            return result;
        },
        
        // 从变量读取并分配外貌积分
        allocateAppearanceFromVar: function() {
            var totalPoints = $gameVariables.value(appearanceDrawVar);
            this.allocateAppearance(totalPoints);
        },
        
        // 分配外貌积分
        allocateAppearance: function(totalPoints) {
            if (totalPoints <= 0) {
                console.warn('外貌积分必须大于0');
                return;
            }
            
            var distributed = this.distributePoints(totalPoints, appearanceRatio);
            
            // 分配到对应变量：上半脸、下半脸、身材、发型、着装
            $gameVariables.setValue(upperFaceVar, distributed[0]);
            $gameVariables.setValue(lowerFaceVar, distributed[1]);
            $gameVariables.setValue(bodyVar, distributed[2]);
            $gameVariables.setValue(hairVar, distributed[3]);
            $gameVariables.setValue(clothingVar, distributed[4]);
            
            // 调试输出
            console.log('外貌积分分配完成 (总计' + totalPoints + '):',
                '上半脸=' + distributed[0] + ', 下半脸=' + distributed[1] + ', 身材=' + distributed[2] + ', ' +
                '发型=' + distributed[3] + ', 着装=' + distributed[4]);
        },
        
        // 从变量读取并分配力量积分
        allocatePowerFromVar: function() {
            var totalPoints = $gameVariables.value(powerDrawVar);
            this.allocatePower(totalPoints);
        },
        
        // 分配力量积分
        allocatePower: function(totalPoints) {
            if (totalPoints <= 0) {
                console.warn('力量积分必须大于0');
                return;
            }
            
            // 使用随机分配算法，随机分配2成、3成、5成
            var distributed = this.distributePowerPointsRandomly(totalPoints);
            
            // 分配到对应变量：智力、武力、权力
            $gameVariables.setValue(intelligenceVar, distributed[0]);
            $gameVariables.setValue(forceVar, distributed[1]);
            $gameVariables.setValue(authorityVar, distributed[2]);
            
            // 计算实际比例用于调试
            var portions = distributed.map(function(val) { 
                return Math.round(val / totalPoints * 10) / 10; 
            });
            
            // 调试输出
            console.log('力量积分随机分配完成 (总计' + totalPoints + '):',
                '智力=' + distributed[0] + '(' + (portions[0]*100) + '%), 武力=' + distributed[1] + '(' + (portions[1]*100) + '%), 权力=' + distributed[2] + '(' + (portions[2]*100) + '%)');
        },
        
        // 从变量读取并分配财富积分
        allocateWealthFromVar: function() {
            var totalPoints = $gameVariables.value(wealthDrawVar);
            this.allocateWealth(totalPoints);
        },
        
        // 分配财富积分
        allocateWealth: function(totalPoints) {
            if (totalPoints <= 0) {
                console.warn('财富积分必须大于0');
                return;
            }
            
            // 财富直接分配，无需细分
            $gameVariables.setValue(wealthVar, totalPoints);
            
            // 调试输出
            console.log('财富积分分配完成: ' + totalPoints);
        },
        
        // 从变量读取并一次性分配所有积分
        allocateAllFromVars: function() {
            this.allocateAppearanceFromVar();
            this.allocatePowerFromVar();  
            this.allocateWealthFromVar();
            
            console.log('所有积分分配完成！');
        },
        
        // 直接指定数值一次性分配所有积分
        allocateAll: function(appearancePoints, powerPoints, wealthPoints) {
            this.allocateAppearance(appearancePoints);
            this.allocatePower(powerPoints);
            this.allocateWealth(wealthPoints);
            
            console.log('所有积分分配完成！外貌=' + appearancePoints + ', 力量=' + powerPoints + ', 财富=' + wealthPoints);
        },
        
        // 获取当前分配状态（用于调试）
        getStatus: function() {
            var appearanceTotal = $gameVariables.value(upperFaceVar) + $gameVariables.value(lowerFaceVar) + 
                                 $gameVariables.value(bodyVar) + $gameVariables.value(hairVar) + 
                                 $gameVariables.value(clothingVar);
            var powerTotal = $gameVariables.value(intelligenceVar) + $gameVariables.value(forceVar) + 
                            $gameVariables.value(authorityVar);
            
            return {
                appearance: {
                    total: appearanceTotal,
                    details: {
                        upperFace: $gameVariables.value(upperFaceVar),
                        lowerFace: $gameVariables.value(lowerFaceVar),
                        body: $gameVariables.value(bodyVar),
                        hair: $gameVariables.value(hairVar),
                        clothing: $gameVariables.value(clothingVar)
                    }
                },
                power: {
                    total: powerTotal,
                    details: {
                        intelligence: $gameVariables.value(intelligenceVar),
                        force: $gameVariables.value(forceVar),
                        authority: $gameVariables.value(authorityVar)
                    }
                },
                wealth: $gameVariables.value(wealthVar),
                grandTotal: function() {
                    return this.appearance.total + this.power.total + this.wealth;
                }
            };
        }
    };

})();