/**
 * ============================================
 * 生产管理系统 - 公共核心模块
 * Production System Common Module
 * 
 * 包含：常量定义、数据层、图表管理、工具函数、XSS防护
 * ============================================
 */

(function(global) {
    'use strict';

    // ============================================
    // 1. 常量定义系统（消除魔法数字/字符串）
    // ============================================
    const CONSTANTS = {
        // 状态枚举
        STATUS: {
            DEVICE: {
                RUNNING: 'running',
                IDLE: 'idle',
                MAINTENANCE: 'maintenance',
                ERROR: 'error'
            },
            STAFF: {
                PRESENT: 'present',
                LEAVE: 'leave',
                BUSINESS: 'business',
                TRAINING: 'training',
                ABSENT: 'absent'
            },
            MATERIAL: {
                NORMAL: 'normal',
                WARNING: 'warning',
                DANGER: 'danger'
            },
            ORDER: {
                PENDING: 'pending',
                PROCESSING: 'processing',
                COMPLETED: 'completed',
                CANCELLED: 'cancelled'
            }
        },

        // 异常预警类型
        ALERT: {
            TYPE: {
                DEVICE_FAULT: 'device_fault',
                MATERIAL_SHORTAGE: 'material_shortage',
                QUALITY_DEFECT: 'quality_defect',
                STAFF_ABSENCE: 'staff_absence',
                PROCESS_ERROR: 'process_error',
                STOP_WAITING: 'stop_waiting'
            },
            // 预警等级
            LEVEL: {
                RED: 'red',       // 红色紧急
                YELLOW: 'yellow', // 黄色警告
                BLUE: 'blue'      // 蓝色提醒
            },
            // 处理状态
            HANDLE_STATUS: {
                PENDING: 'pending',     // 未处理
                PROCESSING: 'processing', // 处理中
                CLOSED: 'closed'        // 已闭环
            }
        },

        // 状态显示文本映射
        STATUS_TEXT: {
            // 设备
            'running': '运行中',
            'idle': '空闲',
            'maintenance': '维护中',
            'error': '故障',
            // 人员
            'present': '出勤',
            'leave': '请假',
            'business': '出差',
            'training': '培训',
            'absent': '缺勤',
            // 物料
            'normal': '充足',
            'warning': '偏低',
            'danger': '告急',
            // 订单
            'pending': '待生产',
            'processing': '生产中',
            'completed': '已完成',
            'cancelled': '已取消',
            // 异常类型
            'device_fault': '设备故障',
            'material_shortage': '物料缺料',
            'quality_defect': '品质不良',
            'staff_absence': '人员离岗',
            'process_error': '工艺报错',
            'stop_waiting': '停机待料',
            // 预警等级
            'red': '紧急',
            'yellow': '警告',
            'blue': '提醒',
            // 处理状态
            'alert_pending': '未处理',
            'alert_processing': '处理中',
            'alert_closed': '已闭环'
        },

        // 状态CSS类映射
        STATUS_CLASS: {
            // 设备
            'running': 'status-running',
            'idle': 'status-normal',
            'maintenance': 'status-warning',
            'error': 'status-danger',
            // 人员
            'present': 'status-present',
            'leave': 'status-leave',
            'business': 'status-business',
            'training': 'status-training',
            'absent': 'status-absent',
            // 物料
            'normal': 'status-normal',
            'warning': 'status-warning',
            'danger': 'status-danger'
        },

        // 状态图标映射
        STATUS_ICON: {
            // 设备
            'running': 'fa-cogs',
            'idle': 'fa-pause-circle',
            'maintenance': 'fa-wrench',
            'error': 'fa-exclamation-triangle',
            // 物料
            'normal': 'fa-check-circle',
            'warning': 'fa-exclamation-circle',
            'danger': 'fa-times-circle'
        },

        // 状态颜色值（用于图表）
        STATUS_COLOR: {
            'running': '#00ff88',
            'idle': '#00d4ff',
            'maintenance': '#ffaa00',
            'error': '#ff4757',
            'present': '#00ff88',
            'leave': '#ffaa00',
            'absent': '#ff4757',
            'normal': '#00d4ff',
            'warning': '#ffaa00',
            'danger': '#ff4757',
            'completed': '#00ff88',
            'processing': '#00d4ff',
            'pending': '#a855f7',
            // 预警等级
            'red': '#ff4757',
            'yellow': '#ffaa00',
            'blue': '#00d4ff',
            // 异常类型图标颜色
            'device_fault': '#ff4757',
            'material_shortage': '#ffaa00',
            'quality_defect': '#a855f7',
            'staff_absence': '#00d4ff',
            'process_error': '#ff4757',
            'stop_waiting': '#ffaa00'
        },

        // OEE阈值
        OEE: {
            TARGET: 85,
            WARNING: 70,
            EXCELLENT: 90
        },

        // 物料库存阈值系数
        STOCK: {
            DANGER_RATIO: 0.3,    // 低于阈值的30%为告急
            WARNING_RATIO: 1.0    // 低于阈值为预警
        },

        // 分页
        PAGINATION: {
            DEFAULT_SIZE: 10
        },

        // 存储键名
        STORAGE_KEYS: {
            DATA: 'productionData',
            OEE_HISTORY: 'oeeHistory',
            DEVICE_LOGS: 'deviceStatusLogs',
            OUTPUT_LOGS: 'outputLogs',
            QUALITY_LOGS: 'qualityLogs',
            HISTORY_RECORDS: 'historyRecords',
            BACKUP: 'dataBackup',
            OUTPUT_RECORDS: 'outputRecords', // 产量记录（实际产出数据）
            ALERTS: 'productionAlerts' // 异常预警记录
        },

        // 图表默认配置
        CHART: {
            THEME: {
                backgroundColor: 'transparent',
                textStyle: { color: 'rgba(255,255,255,0.7)' }
            },
            TOOLTIP: {
                backgroundColor: 'rgba(16, 22, 58, 0.95)',
                borderColor: '#00d4ff',
                textStyle: { color: '#fff' }
            },
            AXIS: {
                axisLine: { lineStyle: { color: 'rgba(0,212,255,0.3)' } },
                axisLabel: { color: 'rgba(255,255,255,0.5)' },
                splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
            }
        }
    };

    // ============================================
    // 2. XSS 防护工具
    // ============================================
    const Security = {
        // HTML转义，防止XSS注入
        escapeHtml(text) {
            if (text === null || text === undefined) return '';
            const div = document.createElement('div');
            div.textContent = String(text);
            return div.innerHTML;
        },

        // 安全的HTML模板渲染
        safeHTML(strings, ...values) {
            return strings.reduce((result, str, i) => {
                const val = values[i];
                return result + str + (val !== undefined ? this.escapeHtml(val) : '');
            }, '');
        },

        // 验证输入（防止注入）
        sanitizeInput(input) {
            if (typeof input !== 'string') return '';
            return input.replace(/[<>\"']/g, '').trim();
        }
    };

    // ============================================
    // 3. 工具函数集合
    // ============================================
    const Utils = {
        // 深拷贝对象
        deepClone(obj) {
            return JSON.parse(JSON.stringify(obj));
        },

        // 格式化数字（千分位）
        formatNumber(num) {
            if (num === null || num === undefined) return '0';
            return Number(num).toLocaleString('zh-CN');
        },

        // 格式化日期
        formatDate(date, format = 'YYYY-MM-DD') {
            const d = date instanceof Date ? date : new Date(date);
            if (isNaN(d.getTime())) return '-';
            
            const pad = (n) => String(n).padStart(2, '0');
            const map = {
                'YYYY': d.getFullYear(),
                'MM': pad(d.getMonth() + 1),
                'DD': pad(d.getDate()),
                'HH': pad(d.getHours()),
                'mm': pad(d.getMinutes()),
                'ss': pad(d.getSeconds())
            };
            
            return format.replace(/YYYY|MM|DD|HH|mm|ss/g, match => map[match]);
        },

        // 格式化日期时间（短格式）
        formatDateTimeShort(date) {
            return this.formatDate(date, 'MM-DD HH:mm');
        },

        // 生成唯一ID
        generateId() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
        },

        // 计算百分比（安全除法）
        safePercentage(numerator, denominator, decimals = 1) {
            if (!denominator || denominator === 0) return 0;
            const result = (numerator / denominator) * 100;
            return Number(result.toFixed(decimals));
        },

        // 数字动画
        animateNumber(elementId, targetValue, duration = 500) {
            const element = document.getElementById(elementId);
            if (!element) return;
            
            if (typeof targetValue === 'string') {
                element.textContent = targetValue;
                return;
            }
            
            const currentValue = parseInt(element.textContent) || 0;
            const diff = targetValue - currentValue;
            if (diff === 0) return;
            
            const steps = 20;
            const stepValue = diff / steps;
            let step = 0;
            
            const timer = setInterval(() => {
                step++;
                const value = Math.round(currentValue + stepValue * step);
                element.textContent = value;
                if (step >= steps) {
                    clearInterval(timer);
                    element.textContent = targetValue;
                }
            }, duration / steps);
        },

        // 防抖函数
        debounce(fn, delay = 300) {
            let timer = null;
            return function(...args) {
                clearTimeout(timer);
                timer = setTimeout(() => fn.apply(this, args), delay);
            };
        },

        // 节流函数
        throttle(fn, limit = 100) {
            let inThrottle = false;
            return function(...args) {
                if (!inThrottle) {
                    fn.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        // 生成CSV并下载
        downloadCSV(content, filename) {
            const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
            URL.revokeObjectURL(link.href);
        },

        // 下载JSON文件
        downloadJSON(data, filename) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
            URL.revokeObjectURL(link.href);
        },

        // 文件导入（Promise封装）
        importFile(accept = '.json') {
            return new Promise((resolve, reject) => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = accept;
                input.onchange = (e) => {
                    const file = e.target.files[0];
                    if (!file) { reject(new Error('未选择文件')); return; }
                    
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        try {
                            if (file.name.endsWith('.json')) {
                                resolve(JSON.parse(event.target.result));
                            } else {
                                resolve(event.target.result);
                            }
                        } catch (err) {
                            reject(new Error('文件格式不正确'));
                        }
                    };
                    reader.onerror = () => reject(new Error('读取文件失败'));
                    reader.readAsText(file);
                };
                input.click();
            });
        }
    };

    // ============================================
    // 4. 数据管理层（统一localStorage操作 + 事件通知）
    // ============================================
    class DataStore {
        constructor() {
            this.data = { lines: [], devices: [], staff: [], materials: [], orders: [], history: [] };
            this.listeners = new Map();
            this.initialized = false;
        }

        // 初始化数据
        init(defaultData = null) {
            if (this.initialized) return this;
            
            const saved = localStorage.getItem(CONSTANTS.STORAGE_KEYS.DATA);
            if (saved) {
                try {
                    this.data = JSON.parse(saved);
                } catch (e) {
                    console.error('DataStore: 解析存储数据失败，使用默认值');
                    this.data = defaultData || this.getDefaultData();
                }
            } else if (defaultData) {
                this.data = defaultData;
                this.save();
            } else {
                this.data = this.getDefaultData();
                this.save();
            }
            
            this.initialized = true;
            this.emit('initialized', this.data);
            return this;
        }

        // 获取默认数据（与原系统兼容）
        getDefaultData() {
            return {
                lines: [
                    { id: 1, code: '产线A-01', name: '传感器组装线A', status: 'running', devices: 2, staff: 20 },
                    { id: 2, code: '产线A-02', name: '传感器组装线B', status: 'running', devices: 1, staff: 18 },
                    { id: 3, code: '产线B-01', name: '开关测试线', status: 'running', devices: 2, staff: 20 },
                    { id: 4, code: '产线B-02', name: '包装线', status: 'running', devices: 1, staff: 17 }
                ],
                devices: [
                    { id: 1, code: 'DEV-001', name: '注塑机01', line: '产线A-01', type: '注塑机', status: 'running', lastMaintenance: '2026-05-10' },
                    { id: 2, code: 'DEV-002', name: '注塑机02', line: '产线A-01', type: '注塑机', status: 'running', lastMaintenance: '2026-05-08' },
                    { id: 3, code: 'DEV-003', name: '组装机械臂', line: '产线A-02', type: '组装机械臂', status: 'maintenance', lastMaintenance: '2026-05-15' },
                    { id: 4, code: 'DEV-004', name: '检测机01', line: '产线B-01', type: '检测机', status: 'running', lastMaintenance: '2026-05-12' },
                    { id: 5, code: 'DEV-005', name: '检测机02', line: '产线B-01', type: '检测机', status: 'idle', lastMaintenance: '2026-05-14' },
                    { id: 6, code: 'DEV-006', name: '包装机', line: '产线B-02', type: '包装机', status: 'error', lastMaintenance: '2026-05-01' }
                ],
                staff: [
                    { id: 1, code: 'EMP001', name: '张三', line: '产线A-01', position: '班长', status: 'present', phone: '138****001' },
                    { id: 2, code: 'EMP002', name: '李四', line: '产线A-01', position: '操作工', status: 'leave', phone: '138****002' },
                    { id: 3, code: 'EMP003', name: '王五', line: '产线A-01', position: '操作工', status: 'present', phone: '138****003' },
                    { id: 4, code: 'EMP004', name: '赵六', line: '产线A-02', position: '技术员', status: 'leave', phone: '138****004' },
                    { id: 5, code: 'EMP005', name: '孙七', line: '产线A-02', position: '操作工', status: 'present', phone: '138****005' },
                    { id: 6, code: 'EMP006', name: '周八', line: '产线B-01', position: '班长', status: 'present', phone: '138****006' },
                    { id: 7, code: 'EMP007', name: '吴九', line: '产线B-01', position: '质检员', status: 'present', phone: '138****007' },
                    { id: 8, code: 'EMP008', name: '郑十', line: '产线B-02', position: '操作工', status: 'present', phone: '138****008' }
                ],
                materials: [
                    { id: 1, code: 'MAT001', name: '塑料外壳', supplier: 'A厂', qty: 8500, threshold: 3000, status: 'normal' },
                    { id: 2, code: 'MAT002', name: '电子元件', supplier: 'B厂', qty: 1200, threshold: 2000, status: 'warning' },
                    { id: 3, code: 'MAT003', name: '铜线材', supplier: 'C厂', qty: 350, threshold: 1000, status: 'danger' },
                    { id: 4, code: 'MAT004', name: '包装材料', supplier: 'D厂', qty: 6000, threshold: 2000, status: 'normal' }
                ],
                orders: [
                    { id: 1, code: 'ORD-2026-0428-001', product: '传感器开关-SW2026-A', customer: '华为技术', line: '产线A-01', qty: 5000, delivery: '2026-05-20', progress: 65, status: 'processing' },
                    { id: 2, code: 'ORD-2026-0425-003', product: '传感器开关-SW2026-B', customer: '比亚迪', line: '产线A-02', qty: 3000, delivery: '2026-05-25', progress: 42, status: 'processing' },
                    { id: 3, code: 'ORD-2026-0420-005', product: '传感器开关-SW2026-C', customer: '小米科技', line: '产线B-01', qty: 8000, delivery: '2026-05-30', progress: 18, status: 'processing' },
                    { id: 4, code: 'ORD-2026-0415-002', product: '传感器开关-SW2026-D', customer: '美的集团', line: '产线B-02', qty: 2000, delivery: '2026-06-05', progress: 8, status: 'processing' }
                ],
                history: []
            };
        }

        // 保存到localStorage
        save() {
            try {
                localStorage.setItem(CONSTANTS.STORAGE_KEYS.DATA, JSON.stringify(this.data));
                this.emit('saved', this.data);
                return true;
            } catch (e) {
                console.error('DataStore: 保存失败', e);
                return false;
            }
        }

        // 获取数据引用
        get() { return this.data; }

        // 获取副本（安全操作）
        getClone() { return Utils.deepClone(this.data); }

        // 重新加载（从localStorage刷新）
        reload() {
            const saved = localStorage.getItem(CONSTANTS.STORAGE_KEYS.DATA);
            if (saved) {
                this.data = JSON.parse(saved);
                this.emit('reloaded', this.data);
            }
            return this.data;
        }

        // CRUD: 添加项目
        addItem(type, item) {
            if (!this.data[type]) return null;
            const newItem = { ...item, id: item.id || this._nextId(type) };
            this.data[type].push(newItem);
            this.save();
            this.emit('itemAdded', { type, item: newItem });
            return newItem;
        }

        // CRUD: 更新项目
        updateItem(type, id, updates) {
            if (!this.data[type]) return false;
            const index = this.data[type].findIndex(item => item.id == id);
            if (index === -1) return false;
            this.data[type][index] = { ...this.data[type][index], ...updates };
            this.save();
            this.emit('itemUpdated', { type, id, item: this.data[type][index] });
            return true;
        }

        // CRUD: 删除项目
        deleteItem(type, id) {
            if (!this.data[type]) return false;
            const originalLength = this.data[type].length;
            this.data[type] = this.data[type].filter(item => item.id != id);
            const success = this.data[type].length < originalLength;
            if (success) {
                this.save();
                this.emit('itemDeleted', { type, id });
            }
            return success;
        }

        // CRUD: 批量删除
        deleteItems(type, ids) {
            if (!this.data[type] || !Array.isArray(ids)) return 0;
            const originalLength = this.data[type].length;
            this.data[type] = this.data[type].filter(item => !ids.includes(item.id));
            const deleted = originalLength - this.data[type].length;
            if (deleted > 0) {
                this.save();
                this.emit('itemsDeleted', { type, ids });
            }
            return deleted;
        }

        // 获取下一个ID
        _nextId(type) {
            const items = this.data[type] || [];
            const maxId = items.reduce((max, item) => Math.max(max, item.id || 0), 0);
            return maxId + 1;
        }

        // 计算物料状态
        calculateMaterialStatus(qty, threshold) {
            if (qty <= threshold * CONSTANTS.STOCK.DANGER_RATIO) return CONSTANTS.STATUS.MATERIAL.DANGER;
            if (qty <= threshold * CONSTANTS.STOCK.WARNING_RATIO) return CONSTANTS.STATUS.MATERIAL.WARNING;
            return CONSTANTS.STATUS.MATERIAL.NORMAL;
        }

        // 计算OEE
        calculateOEE() {
            const totalDevices = this.data.devices.length || 1;
            const runningDevices = this.data.devices.filter(d => d.status === CONSTANTS.STATUS.DEVICE.RUNNING).length;
            const availability = Utils.safePercentage(runningDevices, totalDevices);

            // 从产量记录计算性能率
            const outputLogs = this.getLogs(CONSTANTS.STORAGE_KEYS.OUTPUT_LOGS);
            let performance = 85;
            if (outputLogs.length > 0) {
                const recent = outputLogs.slice(-7);
                const avgPerf = recent.reduce((sum, log) => {
                    return sum + Math.min(Utils.safePercentage(log.actualQty, log.targetQty || log.actualQty * 1.1), 100);
                }, 0) / recent.length;
                performance = Math.round(avgPerf);
            }

            // 从质检记录计算质量率
            const qualityLogs = this.getLogs(CONSTANTS.STORAGE_KEYS.QUALITY_LOGS);
            let quality = 97;
            if (qualityLogs.length > 0) {
                const recent = qualityLogs.slice(-7);
                const avgQual = recent.reduce((sum, log) => sum + parseFloat(log.qualityRate || 0), 0) / recent.length;
                quality = Math.round(avgQual);
            }

            const oee = Math.round(availability * performance * quality / 10000);
            return { oee, availability, performance, quality };
        }

        // 计算出勤率
        calculateAttendance() {
            const total = this.data.staff.length;
            if (total === 0) return { present: 0, total: 0, rate: 0 };
            const present = this.data.staff.filter(s => s.status === CONSTANTS.STATUS.STAFF.PRESENT).length;
            return { present, total, rate: Utils.safePercentage(present, total) };
        }

        // 设备状态统计
        getDeviceStats() {
            const stats = { running: 0, idle: 0, maintenance: 0, error: 0, total: this.data.devices.length };
            this.data.devices.forEach(d => { stats[d.status] = (stats[d.status] || 0) + 1; });
            return stats;
        }

        // 日志操作
        getLogs(key) {
            try {
                return JSON.parse(localStorage.getItem(key)) || [];
            } catch { return []; }
        }

        addLog(key, log) {
            const logs = this.getLogs(key);
            logs.push({ ...log, recordTime: new Date().toISOString() });
            localStorage.setItem(key, JSON.stringify(logs.slice(-100))); // 只保留最近100条
            return logs;
        }

        // OEE历史记录
        getOEEHistory() {
            return this.getLogs(CONSTANTS.STORAGE_KEYS.OEE_HISTORY);
        }

        recordOEE() {
            const oeeData = this.calculateOEE();
            const attendance = this.calculateAttendance();
            const logs = this.getLogs(CONSTANTS.STORAGE_KEYS.OEE_HISTORY);
            
            logs.push({
                ...oeeData,
                attendanceRate: attendance.rate,
                timestamp: new Date().toISOString()
            });
            
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.OEE_HISTORY, JSON.stringify(logs.slice(-50)));
            return oeeData;
        }

        // 初始化OEE历史（如果没有数据）
        initOEEHistory() {
            const history = this.getOEEHistory();
            if (history.length === 0) {
                const oeeData = this.calculateOEE();
                const attendance = this.calculateAttendance();
                const initialHistory = [];
                
                for (let i = 10; i >= 1; i--) {
                    const time = new Date(Date.now() - i * 60000);
                    const variation = (Math.random() * 10 - 5);
                    const histOEE = Math.max(60, Math.min(95, oeeData.oee + variation)).toFixed(1);
                    initialHistory.push({
                        timestamp: time.toISOString(),
                        oee: parseFloat(histOEE),
                        availability: oeeData.availability,
                        performance: oeeData.performance,
                        quality: oeeData.quality,
                        attendanceRate: Math.max(0, attendance.rate - Math.floor(Math.random() * 5))
                    });
                }
                
                localStorage.setItem(CONSTANTS.STORAGE_KEYS.OEE_HISTORY, JSON.stringify(initialHistory));
            }
            return this.getOEEHistory();
        }

        // ============================================
        // 产量记录管理（实际产出数据，与订单进度独立）
        // ============================================
        getOutputRecords() {
            return this.getLogs(CONSTANTS.STORAGE_KEYS.OUTPUT_RECORDS);
        }

        addOutputRecord(record) {
            const records = this.getOutputRecords();
            // 安全数值转换：支持字符串数字和实际数字
            const toSafeInt = (val) => {
                if (val === null || val === undefined || val === '') return 0;
                const n = typeof val === 'number' ? val : parseInt(String(val).trim(), 10);
                return isNaN(n) ? 0 : Math.max(0, n);
            };
            const newRecord = {
                id: record.id || Utils.generateId(),
                date: record.date || Utils.formatDate(new Date()), // YYYY-MM-DD
                month: record.month || (new Date().getMonth() + 1), // 1-12
                year: record.year || new Date().getFullYear(),
                line: record.line || '', // 产线
                product: record.product || '', // 产品
                actualQty: toSafeInt(record.actualQty), // 实际产量
                targetQty: toSafeInt(record.targetQty), // 目标产量
                note: record.note || '',
                createdAt: new Date().toISOString()
            };
            records.push(newRecord);
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.OUTPUT_RECORDS, JSON.stringify(records));
            this.emit('outputRecordAdded', newRecord);
            return newRecord;
        }

        updateOutputRecord(id, updates) {
            const records = this.getOutputRecords();
            const index = records.findIndex(r => r.id == id);
            if (index === -1) return false;
            // 安全数值转换
            const toSafeInt = (val) => {
                if (val === null || val === undefined || val === '') return 0;
                const n = typeof val === 'number' ? val : parseInt(String(val).trim(), 10);
                return isNaN(n) ? 0 : Math.max(0, n);
            };
            const safeUpdates = { ...updates };
            if ('actualQty' in safeUpdates) safeUpdates.actualQty = toSafeInt(safeUpdates.actualQty);
            if ('targetQty' in safeUpdates) safeUpdates.targetQty = toSafeInt(safeUpdates.targetQty);
            records[index] = { ...records[index], ...safeUpdates, updatedAt: new Date().toISOString() };
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.OUTPUT_RECORDS, JSON.stringify(records));
            this.emit('outputRecordUpdated', records[index]);
            return true;
        }

        deleteOutputRecord(id) {
            let records = this.getOutputRecords();
            const originalLen = records.length;
            records = records.filter(r => r.id != id);
            if (records.length < originalLen) {
                localStorage.setItem(CONSTANTS.STORAGE_KEYS.OUTPUT_RECORDS, JSON.stringify(records));
                this.emit('outputRecordDeleted', { id });
                return true;
            }
            return false;
        }

        // 按月获取产量数据（用于图表）
        getMonthlyOutput(year) {
            const records = this.getOutputRecords();
            const targetYear = year || new Date().getFullYear();
            const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
            
            return months.map(m => {
                const monthRecords = records.filter(r => r.year === targetYear && r.month === m);
                const actual = monthRecords.reduce((sum, r) => sum + (r.actualQty || 0), 0);
                const target = monthRecords.reduce((sum, r) => sum + (r.targetQty || 0), 0);
                // 如果没有记录，返回null表示需要回退到订单计算
                return monthRecords.length > 0 ? { actual, target, hasRecord: true } : { actual: 0, target: 0, hasRecord: false };
            });
        }

        // 初始化产量记录（如果没有数据，从订单生成初始值）
        initOutputRecords() {
            const records = this.getOutputRecords();
            if (records.length === 0) {
                // 从现有订单生成初始产量记录
                const data = this.data;
                const currentYear = new Date().getFullYear();
                const currentMonth = new Date().getMonth() + 1;
                
                for (let m = 1; m <= currentMonth; m++) {
                    const monthOrders = data.orders.filter(o => {
                        if (!o.delivery) return false;
                        const d = new Date(o.delivery);
                        return d.getFullYear() === currentYear && (d.getMonth() + 1) === m;
                    });
                    
                    const actualQty = monthOrders.reduce((sum, o) => sum + Math.floor(o.qty * (o.progress || 0) / 100), 0);
                    const targetQty = monthOrders.reduce((sum, o) => sum + o.qty, 0);
                    
                    if (actualQty > 0 || targetQty > 0) {
                        this.addOutputRecord({
                            date: `${currentYear}-${String(m).padStart(2, '0')}-01`,
                            month: m,
                            year: currentYear,
                            line: '',
                            product: '',
                            actualQty,
                            targetQty,
                            note: '系统自动初始化'
                        });
                    }
                }
            }
            return this.getOutputRecords();
        }

        // ==================== 异常预警管理 ====================
        getAlerts() {
            return this.getLogs(CONSTANTS.STORAGE_KEYS.ALERTS);
        }

        addAlert(alert) {
            const alerts = this.getAlerts();
            const newAlert = {
                id: alert.id || Utils.generateId(),
                serialNo: alert.serialNo || this._nextAlertSerial(),
                type: alert.type || CONSTANTS.ALERT.TYPE.DEVICE_FAULT,
                level: alert.level || CONSTANTS.ALERT.LEVEL.YELLOW,
                position: alert.position || '',
                line: alert.line || '',
                station: alert.station || '',
                process: alert.process || '',
                triggerTime: alert.triggerTime || Utils.formatDateTime(new Date()),
                faultCode: alert.faultCode || '',
                phenomenon: alert.phenomenon || '',
                downtime: parseInt(alert.downtime) || 0,
                affectedOutput: parseInt(alert.affectedOutput) || 0,
                staffOnDuty: parseInt(alert.staffOnDuty) || 0,
                materialCode: alert.materialCode || '',
                qualityRate: parseFloat(alert.qualityRate) || 0,
                defectRate: parseFloat(alert.defectRate) || 0,
                responsibleTeam: alert.responsibleTeam || '',
                handler: alert.handler || '',
                handleStatus: alert.handleStatus || CONSTANTS.ALERT.HANDLE_STATUS.PENDING,
                estimatedRecovery: alert.estimatedRecovery || '',
                cumulativeCount: parseInt(alert.cumulativeCount) || 1,
                note: alert.note || '',
                createdAt: new Date().toISOString()
            };
            alerts.unshift(newAlert);
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
            this.emit('alertAdded', newAlert);
            return newAlert;
        }

        updateAlert(id, updates) {
            const alerts = this.getAlerts();
            const index = alerts.findIndex(a => a.id === id);
            if (index === -1) return false;
            alerts[index] = { ...alerts[index], ...updates, updatedAt: new Date().toISOString() };
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
            this.emit('alertUpdated', alerts[index]);
            return true;
        }

        deleteAlert(id) {
            let alerts = this.getAlerts();
            const originalLen = alerts.length;
            alerts = alerts.filter(a => a.id !== id);
            if (alerts.length < originalLen) {
                localStorage.setItem(CONSTANTS.STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
                this.emit('alertDeleted', { id });
                return true;
            }
            return false;
        }

        // 获取异常统计
        getAlertStats() {
            const alerts = this.getAlerts();
            const stats = {
                total: alerts.length,
                pending: alerts.filter(a => a.handleStatus === CONSTANTS.ALERT.HANDLE_STATUS.PENDING).length,
                processing: alerts.filter(a => a.handleStatus === CONSTANTS.ALERT.HANDLE_STATUS.PROCESSING).length,
                closed: alerts.filter(a => a.handleStatus === CONSTANTS.ALERT.HANDLE_STATUS.CLOSED).length,
                red: alerts.filter(a => a.level === CONSTANTS.ALERT.LEVEL.RED).length,
                yellow: alerts.filter(a => a.level === CONSTANTS.ALERT.LEVEL.YELLOW).length,
                blue: alerts.filter(a => a.level === CONSTANTS.ALERT.LEVEL.BLUE).length
            };
            return stats;
        }

        // 生成异常流水号
        _nextAlertSerial() {
            const now = new Date();
            const prefix = `ALT-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
            const alerts = this.getAlerts();
            const todayAlerts = alerts.filter(a => a.serialNo && a.serialNo.startsWith(prefix));
            const seq = todayAlerts.length + 1;
            return `${prefix}-${String(seq).padStart(3, '0')}`;
        }

        // 初始化示例异常数据
        initAlerts() {
            const alerts = this.getAlerts();
            if (alerts.length === 0) {
                const sampleAlerts = [
                    { type: 'device_fault', level: 'red', position: '产线A-01', line: '产线A-01', station: '注塑机#3', process: '注塑成型', faultCode: 'ERR-301', phenomenon: '伺服电机过载报警', downtime: 45, affectedOutput: 120, responsibleTeam: '维修A组', handler: '张伟', handleStatus: 'processing', estimatedRecovery: '2026-01-15 14:30', note: '已联系设备厂家' },
                    { type: 'material_shortage', level: 'yellow', position: '产线B-02', line: '产线B-02', station: '装配工位', process: '组件装配', materialCode: 'MAT-2026-0089', downtime: 15, affectedOutput: 50, responsibleTeam: '物料组', handler: '李明', handleStatus: 'pending', estimatedRecovery: '2026-01-15 12:00', note: '正在协调仓库调拨' },
                    { type: 'quality_defect', level: 'yellow', position: '产线A-03', line: '产线A-03', station: '检测台', process: '成品检验', qualityRate: 92.5, defectRate: 7.5, cumulativeCount: 3, responsibleTeam: '品质组', handler: '王芳', handleStatus: 'processing', estimatedRecovery: '2026-01-15 16:00', note: '排查模具磨损情况' },
                    { type: 'staff_absence', level: 'blue', position: '产线C-01', line: '产线C-01', station: '包装工位', process: '成品包装', staffOnDuty: 2, downtime: 0, responsibleTeam: '生产C组', handler: '赵强', handleStatus: 'closed', note: '已安排替岗人员' }
                ];
                sampleAlerts.forEach(a => this.addAlert(a));
            }
            return this.getAlerts();
        }

        // 事件系统
        on(event, callback) {
            if (!this.listeners.has(event)) {
                this.listeners.set(event, new Set());
            }
            this.listeners.get(event).add(callback);
            return () => this.off(event, callback);
        }

        off(event, callback) {
            if (this.listeners.has(event)) {
                this.listeners.get(event).delete(callback);
            }
        }

        emit(event, data) {
            if (this.listeners.has(event)) {
                this.listeners.get(event).forEach(cb => {
                    try { cb(data); } catch (e) { console.error('DataStore事件错误:', e); }
                });
            }
        }
    }

    // ============================================
    // 5. ECharts 图表管理器（防止内存泄漏）
    // ============================================
    class ChartManager {
        constructor() {
            this.instances = new Map();
            this.resizeObserver = null;
        }

        // 获取或创建图表实例（复用已有实例）
        get(containerId, theme = 'dark') {
            const container = typeof containerId === 'string' 
                ? document.getElementById(containerId) 
                : containerId;
            
            if (!container) {
                console.warn(`ChartManager: 容器 ${containerId} 不存在`);
                return null;
            }

            // 如果已有实例，直接返回
            if (this.instances.has(container)) {
                return this.instances.get(container);
            }

            // 创建新实例
            const chart = echarts.init(container, theme, { renderer: 'canvas' });
            this.instances.set(container, chart);
            return chart;
        }

        // 设置图表选项（封装常用配置）
        setOption(containerId, option, merge = false) {
            const chart = this.get(containerId);
            if (!chart) return false;

            // 合并默认配置
            const defaultOption = {
                ...CONSTANTS.CHART.THEME,
                tooltip: {
                    ...CONSTANTS.CHART.TOOLTIP,
                    ...option.tooltip
                }
            };

            chart.setOption({ ...defaultOption, ...option }, { notMerge: !merge });
            return true;
        }

        // 创建标准折线图
        lineChart(containerId, { xData, series, legends = [], yFormatter = '{value}', yMax = null }) {
            return this.setOption(containerId, {
                tooltip: { trigger: 'axis' },
                legend: legends.length > 0 ? { data: legends, textStyle: { color: 'rgba(255,255,255,0.7)' }, top: 0 } : { show: false },
                grid: { left: '3%', right: '4%', bottom: '3%', top: legends.length > 0 ? '15%' : '10%', containLabel: true },
                xAxis: { 
                    type: 'category', 
                    data: xData, 
                    ...CONSTANTS.CHART.AXIS 
                },
                yAxis: { 
                    type: 'value', 
                    max: yMax,
                    axisLabel: { formatter: yFormatter, color: 'rgba(255,255,255,0.5)' },
                    ...CONSTANTS.CHART.AXIS
                },
                series
            });
        }

        // 创建标准饼图
        pieChart(containerId, { data, radius = ['40%', '70%'], center = ['50%', '50%'], showLegend = false }) {
            return this.setOption(containerId, {
                tooltip: { trigger: 'item' },
                legend: showLegend ? { textStyle: { color: 'rgba(255,255,255,0.7)' } } : { show: false },
                series: [{
                    type: 'pie',
                    radius,
                    center,
                    data,
                    label: { color: 'rgba(255,255,255,0.7)' },
                    emphasis: { itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0, 212, 255, 0.5)' } }
                }]
            });
        }

        // 创建标准柱状图
        barChart(containerId, { xData, series, legends = [], xAxisExtra = {} }) {
            return this.setOption(containerId, {
                tooltip: { trigger: 'axis' },
                legend: legends.length > 0 ? { data: legends, textStyle: { color: 'rgba(255,255,255,0.7)' }, top: 0 } : { show: false },
                grid: { left: '3%', right: '4%', bottom: '3%', top: legends.length > 0 ? '20%' : '10%', containLabel: true },
                xAxis: { type: 'category', data: xData, ...CONSTANTS.CHART.AXIS, ...xAxisExtra },
                yAxis: { type: 'value', ...CONSTANTS.CHART.AXIS },
                series
            });
        }

        // 创建横向柱状图
        horizontalBarChart(containerId, { yData, data, barWidth = '50%' }) {
            return this.setOption(containerId, {
                tooltip: { trigger: 'axis' },
                grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
                xAxis: { type: 'value', ...CONSTANTS.CHART.AXIS },
                yAxis: { 
                    type: 'category', 
                    data: yData, 
                    axisLabel: { fontSize: 11 },
                    ...CONSTANTS.CHART.AXIS 
                },
                series: [{
                    type: 'bar',
                    data,
                    barWidth,
                    label: { show: true, position: 'right', color: 'rgba(255,255,255,0.7)' }
                }]
            });
        }

        // 销毁指定图表
        dispose(containerId) {
            const container = typeof containerId === 'string' 
                ? document.getElementById(containerId) 
                : containerId;
            
            if (this.instances.has(container)) {
                this.instances.get(container).dispose();
                this.instances.delete(container);
            }
        }

        // 销毁所有图表
        disposeAll() {
            this.instances.forEach(chart => chart.dispose());
            this.instances.clear();
        }

        // 响应所有图表大小变化
        resize() {
            this.instances.forEach(chart => {
                try { chart.resize(); } catch (e) {}
            });
        }

        // 自动监听窗口大小变化（防抖）
        autoResize() {
            if (this.resizeHandler) return;
            this.resizeHandler = Utils.throttle(() => this.resize(), 200);
            window.addEventListener('resize', this.resizeHandler);
        }

        // 停止自动监听
        stopAutoResize() {
            if (this.resizeHandler) {
                window.removeEventListener('resize', this.resizeHandler);
                this.resizeHandler = null;
            }
        }
    }

    // ============================================
    // 6. Toast 通知系统
    // ============================================
    class ToastSystem {
        constructor() {
            this.container = null;
            this.icons = {
                success: 'fa-check-circle',
                error: 'fa-times-circle',
                warning: 'fa-exclamation-triangle',
                info: 'fa-info-circle'
            };
            this._initContainer();
        }

        _initContainer() {
            let container = document.getElementById('toast-container');
            if (!container) {
                container = document.createElement('div');
                container.id = 'toast-container';
                container.className = 'toast-container';
                document.body.appendChild(container);
            }
            this.container = container;
        }

        show(type, title, message, duration = 3000) {
            if (!this.container) this._initContainer();
            
            const toast = document.createElement('div');
            toast.className = `custom-toast ${type}`;
            toast.innerHTML = `
                <i class="fas ${this.icons[type] || this.icons.info}"></i>
                <div class="toast-msg">
                    <div class="toast-title">${Security.escapeHtml(title)}</div>
                    <div class="toast-text">${Security.escapeHtml(message)}</div>
                </div>
            `;
            
            this.container.appendChild(toast);
            
            // 动画结束后移除
            setTimeout(() => {
                if (toast.parentNode) toast.remove();
            }, duration);
            
            return toast;
        }

        success(title, message) { return this.show('success', title, message); }
        error(title, message) { return this.show('error', title, message); }
        warning(title, message) { return this.show('warning', title, message); }
        info(title, message) { return this.show('info', title, message); }
    }

    // ============================================
    // 7. 粒子动画系统（优化版）
    // ============================================
    class ParticleSystem {
        constructor(canvasId, options = {}) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;
            
            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.animationId = null;
            this.running = false;
            
            // 可配置参数
            this.count = options.count || 60;           // 默认60个粒子（降低数量）
            this.maxDistance = options.maxDistance || 120;
            this.speed = options.speed || 0.5;           // 降低速度
            this.colors = options.colors || ['#00d4ff', '#00ff88'];
            
            this._resize();
            this._initParticles();
            
            window.addEventListener('resize', Utils.throttle(() => this._resize(), 300));
        }

        _resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        _initParticles() {
            this.particles = [];
            for (let i = 0; i < this.count; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    vx: (Math.random() - 0.5) * this.speed,
                    vy: (Math.random() - 0.5) * this.speed,
                    size: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.4 + 0.15,
                    color: this.colors[Math.floor(Math.random() * this.colors.length)]
                });
            }
        }

        _draw() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            // 使用空间分割优化：只检查相邻粒子
            const cellSize = this.maxDistance;
            const cells = new Map();
            
            // 将粒子放入网格
            this.particles.forEach((p, i) => {
                const cellX = Math.floor(p.x / cellSize);
                const cellY = Math.floor(p.y / cellSize);
                const key = `${cellX},${cellY}`;
                if (!cells.has(key)) cells.set(key, []);
                cells.get(key).push(i);
            });
            
            // 只检查相邻网格的粒子
            const processed = new Set();
            cells.forEach((indices, key) => {
                const [cx, cy] = key.split(',').map(Number);
                // 检查当前网格和相邻网格
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        const neighborKey = `${cx + dx},${cy + dy}`;
                        const neighbors = cells.get(neighborKey);
                        if (!neighbors) continue;
                        
                        indices.forEach(i => {
                            neighbors.forEach(j => {
                                if (i >= j || processed.has(`${i}-${j}`)) return;
                                processed.add(`${i}-${j}`);
                                
                                const p1 = this.particles[i];
                                const p2 = this.particles[j];
                                const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                                
                                if (dist < this.maxDistance) {
                                    this.ctx.beginPath();
                                    this.ctx.moveTo(p1.x, p1.y);
                                    this.ctx.lineTo(p2.x, p2.y);
                                    this.ctx.strokeStyle = `rgba(0, 212, 255, ${0.12 * (1 - dist / this.maxDistance)})`;
                                    this.ctx.lineWidth = 0.5;
                                    this.ctx.stroke();
                                }
                            });
                        });
                    }
                }
            });
            
            // 绘制粒子
            this.particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;
                
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                const rgb = p.color === '#00d4ff' ? '0, 212, 255' : '0, 255, 136';
                this.ctx.fillStyle = `rgba(${rgb}, ${p.opacity})`;
                this.ctx.fill();
            });
            
            this.animationId = requestAnimationFrame(() => this._draw());
        }

        start() {
            if (this.running || !this.canvas) return;
            this.running = true;
            this._draw();
        }

        stop() {
            this.running = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
        }

        destroy() {
            this.stop();
            this.particles = [];
        }
    }

    // ============================================
    // 8. 表格渲染器（安全渲染）
    // ============================================
    class TableRenderer {
        constructor(options = {}) {
            this.emptyTemplate = options.emptyTemplate || '<div class="empty-state"><i class="fas fa-inbox"></i><h5>暂无数据</h5><p>暂无记录</p></div>';
        }

        // 安全渲染表格行
        renderRows(containerId, rowsHtml) {
            const container = document.getElementById(containerId);
            if (!container) return;
            container.innerHTML = rowsHtml;
        }

        // 渲染空状态
        renderEmpty(containerId, { icon = 'fa-inbox', title = '暂无数据', message = '暂无记录', colspan = 1 } = {}) {
            const container = document.getElementById(containerId);
            if (!container) return;
            container.innerHTML = `<tr><td colspan="${colspan}" class="text-center" style="padding: 40px;">
                <div class="empty-state"><i class="fas ${icon}"></i><h5>${Security.escapeHtml(title)}</h5><p>${Security.escapeHtml(message)}</p></div>
            </td></tr>`;
        }

        // 渲染分页
        renderPagination(containerId, { current, total, pageSize, totalItems, onPageChange }) {
            const infoEl = document.getElementById(`${containerId}-info`);
            const controlsEl = document.getElementById(`${containerId}-controls`);
            
            const start = (current - 1) * pageSize + 1;
            const end = Math.min(current * pageSize, totalItems);
            
            if (infoEl) {
                infoEl.textContent = totalItems > 0 
                    ? `显示 ${start}-${end} 条，共 ${totalItems} 条记录`
                    : '暂无记录';
            }
            
            if (controlsEl) {
                let html = '';
                // 上一页
                html += `<button ${current <= 1 ? 'disabled' : ''} data-page="${current - 1}">&laquo;</button>`;
                // 页码
                const totalPages = Math.ceil(totalItems / pageSize) || 1;
                const maxVisible = 5;
                let startPage = Math.max(1, current - Math.floor(maxVisible / 2));
                let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                
                if (endPage - startPage < maxVisible - 1) {
                    startPage = Math.max(1, endPage - maxVisible + 1);
                }
                
                if (startPage > 1) html += `<button data-page="1">1</button>${startPage > 2 ? '<span>...</span>' : ''}`;
                
                for (let i = startPage; i <= endPage; i++) {
                    html += `<button class="${i === current ? 'active' : ''}" data-page="${i}">${i}</button>`;
                }
                
                if (endPage < totalPages) {
                    html += `${endPage < totalPages - 1 ? '<span>...</span>' : ''}<button data-page="${totalPages}">${totalPages}</button>`;
                }
                
                // 下一页
                html += `<button ${current >= totalPages ? 'disabled' : ''} data-page="${current + 1}">&raquo;</button>`;
                
                controlsEl.innerHTML = html;
                
                // 绑定事件
                controlsEl.querySelectorAll('button[data-page]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const page = parseInt(btn.dataset.page);
                        if (page >= 1 && page <= totalPages && page !== current) {
                            onPageChange(page);
                        }
                    });
                });
            }
        }
    }

    // ============================================
    // 导出到全局命名空间
    // ============================================
    global.PROD_SYSTEM = {
        CONSTANTS,
        Security,
        Utils,
        DataStore,
        ChartManager,
        ToastSystem,
        ParticleSystem,
        TableRenderer,
        
        // 便捷实例（懒加载）
        _store: null,
        _charts: null,
        _toast: null,
        
        get store() {
            if (!this._store) this._store = new DataStore();
            return this._store;
        },
        
        get charts() {
            if (!this._charts) this._charts = new ChartManager();
            return this._charts;
        },
        
        get toast() {
            if (!this._toast) this._toast = new ToastSystem();
            return this._toast;
        }
    };

})(window);
