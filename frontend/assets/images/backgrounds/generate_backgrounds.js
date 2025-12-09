// 为《将进酒》生成不同风格的背景图片
// 这个脚本可以用来生成预定义的背景图片

const backgroundConfigs = [
    {
        seed: 12876,
        name: "wine_passion",
        title: "酒狂豪放",
        description: "表现诗中酒入豪肠的狂放激情",
        params: {
            particleCount: 8000,
            flowSpeed: 1.8,
            poeticChaos: 0.012,
            passionIntensity: 0.7,
            timeCycle: 0.006,
            trailLength: 8,
            colorPalette: ['#8B4513', '#FFD700', '#DC143C', '#1C1C1C']
        }
    },
    {
        seed: 24591,
        name: "moonlight_contemplation",
        title: "月下沉思",
        description: "表现诗中对月独酌的沉思与感怀",
        params: {
            particleCount: 6000,
            flowSpeed: 0.8,
            poeticChaos: 0.005,
            passionIntensity: 0.3,
            timeCycle: 0.003,
            trailLength: 12,
            colorPalette: ['#F0F8FF', '#C0C0C0', '#4682B4', '#2F4F4F']
        }
    },
    {
        seed: 38247,
        name: "time_flowing",
        title: "时光如流",
        description: "表现黄河之水天上来，奔流到海不复回的壮阔",
        params: {
            particleCount: 10000,
            flowSpeed: 2.2,
            poeticChaos: 0.008,
            passionIntensity: 0.5,
            timeCycle: 0.008,
            trailLength: 6,
            colorPalette: ['#4169E1', '#00CED1', '#FFD700', '#8B008B']
        }
    },
    {
        seed: 47382,
        name: "golden_autumn",
        title: "金秋雅韵",
        description: "表现诗中金秋时节的雅致与美感",
        params: {
            particleCount: 7000,
            flowSpeed: 1.0,
            poeticChaos: 0.006,
            passionIntensity: 0.4,
            timeCycle: 0.004,
            trailLength: 10,
            colorPalette: ['#FFD700', '#FF8C00', '#DAA520', '#8B4513']
        }
    },
    {
        seed: 56789,
        name: "ink_wash_poetry",
        title: "水墨诗意",
        description: "中国传统水墨画风格的诗意表达",
        params: {
            particleCount: 5000,
            flowSpeed: 0.6,
            poeticChaos: 0.004,
            passionIntensity: 0.2,
            timeCycle: 0.002,
            trailLength: 15,
            colorPalette: ['#1C1C1C', '#696969', '#F5F5F5', '#E8E8E8']
        }
    }
];

console.log("《将进酒》背景图片配置生成完成");
console.log("使用方法：");
console.log("1. 打开 jiang_jin_jiu_generator.html");
console.log("2. 输入对应的seed值");
console.log("3. 调整参数或直接使用预设");
console.log("4. 点击Download保存图片");
console.log("");
console.log("预设配置：");
backgroundConfigs.forEach((config, index) => {
    console.log(`${index + 1}. ${config.title} (Seed: ${config.seed})`);
    console.log(`   ${config.description}`);
});