/* ==========================================================================
   DLI Course Final Assessment & Bazaar Account Gate Module
   ========================================================================== */

(function () {
  // Configurable settings — update bazaarRegisterUrl or verifyBazaarAccount when integrating Seeed SSO/API
  const QUIZ_CONFIG = {
    bazaarRegisterUrl: 'https://www.seeedstudio.com/customer/account/create/',
    bazaarLoginUrl: 'https://www.seeedstudio.com/customer/account/login/',
    passScore: 15, // 15 / 15 (100%) to pass
    storageKey: 'dli_bazaar_account_v1',
    resultStorageKey: 'dli_quiz_last_result_v1',

    /**
     * Async account verification hook.
     * Currently validates email & display name on the frontend and caches in localStorage.
     * Replace the body with a fetch() to Seeed Bazaar API / SSO endpoint once available.
     */
    async verifyBazaarAccount(account) {
      const email = (account.email || '').trim();
      const name = (account.name || '').trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        return { ok: false, reason: 'invalid_email' };
      }
      if (name.length < 2) {
        return { ok: false, reason: 'invalid_name' };
      }
      return {
        ok: true,
        account: {
          email,
          name,
          verifiedAt: new Date().toISOString()
        }
      };
    }
  };

  // Bilingual 15-Question Bank
  const QUESTIONS = [
    {
      id: 1,
      answer: 1, // B
      zh: {
        q: '本课程主要使用哪款机器人作为真实硬件平台？',
        options: [
          'Unitree G1',
          'Seeed reBot Arm B601-RS',
          'NVIDIA Carter',
          'Universal Robots UR10'
        ],
        explanation: '本课程围绕 Seeed reBot Arm B601-RS 开源机械臂展开硬件校准、遥操作采集与真机部署。'
      },
      en: {
        q: 'Which robot is primarily used as the real-world hardware platform in this course?',
        options: [
          'Unitree G1',
          'Seeed reBot Arm B601-RS',
          'NVIDIA Carter',
          'Universal Robots UR10'
        ],
        explanation: 'The course builds its hardware calibration, teleoperation, and real-world deployment workflow around the Seeed reBot Arm B601-RS.'
      }
    },
    {
      id: 2,
      answer: 2, // C
      zh: {
        q: '课程使用哪个平台构建机器人的仿真环境？',
        options: [
          'Gazebo Classic',
          'MATLAB Simulink',
          'NVIDIA Isaac Sim',
          'Unreal Engine'
        ],
        explanation: '课程通过 NVIDIA Isaac Sim 构建与真实机械臂对应的数字孪生仿真环境。'
      },
      en: {
        q: 'Which platform is used in this course to build the robot simulation environment?',
        options: [
          'Gazebo Classic',
          'MATLAB Simulink',
          'NVIDIA Isaac Sim',
          'Unreal Engine'
        ],
        explanation: 'NVIDIA Isaac Sim is used to build the digital twin and simulation environment matching the real robot.'
      }
    },
    {
      id: 3,
      answer: 1, // B
      zh: {
        q: '下列哪一项最符合课程中的 Sim-to-Real 流程？',
        options: [
          '部署模型 → 采集数据 → 建立仿真 → 训练模型',
          '采集演示 → 仿真与增强 → 训练策略 → 部署并评估',
          '建立网站 → 标注文本 → 训练语言模型 → 部署到云端',
          '设计电机 → 制作机械臂 → 编写网页 → 测试网络'
        ],
        explanation: '完整的 Sim-to-Real VLA 链路依次为：采集演示数据 → 仿真与数据增强 → 训练策略模型 → 边缘部署与真机评估。'
      },
      en: {
        q: 'Which workflow best matches the Sim-to-Real pipeline taught in this course?',
        options: [
          'Deploy model → Collect data → Build simulation → Train model',
          'Collect demonstrations → Simulate & augment → Train policy → Deploy & evaluate',
          'Build website → Label text → Train language model → Deploy to cloud',
          'Design motors → Build robotic arm → Write web pages → Test network'
        ],
        explanation: 'The end-to-end Sim-to-Real VLA pipeline follows: Collect demonstrations → Simulate & augment → Train policy → Deploy & evaluate.'
      }
    },
    {
      id: 4,
      answer: 0, // A
      zh: {
        q: '在主从遥操作系统中，操作者控制领导臂的主要目的是什么？',
        options: [
          '为跟随臂提供人类操作示范',
          '提高摄像头分辨率',
          '自动生成三维模型',
          '测试 Jetson 的网络带宽'
        ],
        explanation: '操作者通过控制主臂（Leader Arm）驱动从臂（Follower Arm）执行任务，从而记录高质量的人类示范轨迹。'
      },
      en: {
        q: 'In a leader-follower teleoperation system, what is the primary purpose of controlling the leader arm?',
        options: [
          'Provide human demonstration trajectories for the follower arm',
          'Increase camera resolution',
          'Automatically generate 3D CAD models',
          'Benchmark Jetson network bandwidth'
        ],
        explanation: 'Controlling the leader arm drives the follower arm to record human demonstration trajectories for imitation learning.'
      }
    },
    {
      id: 5,
      answer: 2, // C
      zh: {
        q: '采集机器人演示数据时，通常需要同步记录哪些内容？',
        options: [
          '仅记录自然语言任务指令',
          '仅记录摄像头视频',
          '摄像头观测、机器人状态、动作和语言指令',
          '训练损失、模型参数和推理速度'
        ],
        explanation: 'VLA（Vision-Language-Action）训练数据集需要同步记录视觉观测、关节状态、动作指令以及自然语言任务描述。'
      },
      en: {
        q: 'What data must be recorded synchronously when collecting robot demonstrations?',
        options: [
          'Only natural language task instructions',
          'Only camera video streams',
          'Camera observations, robot state, actions, and language instructions',
          'Training loss, model weights, and inference speed'
        ],
        explanation: 'Training a VLA policy requires synchronized visual observations, proprioceptive robot state, actions, and task language instructions.'
      }
    },
    {
      id: 6,
      answer: 1, // B
      zh: {
        q: '将 reBot Arm 的数字模型导入 Isaac Sim，主要是为了什么？',
        options: [
          '替换机器人的控制器',
          '建立与真实机器人对应的仿真平台',
          '修改机器人产品外观',
          '将机械臂转换为移动机器人'
        ],
        explanation: '导入数字模型（URDF/USD）可以构建与真实硬件运动学一致的仿真平台，用于合成数据采集与策略验证。'
      },
      en: {
        q: 'Why is the digital model of the reBot Arm imported into Isaac Sim?',
        options: [
          'To replace the physical robot controller',
          'To establish a simulation platform corresponding to the real robot',
          'To redesign the physical appearance of the product',
          'To convert the robotic arm into a mobile robot'
        ],
        explanation: 'Importing the robot asset builds a kinematically accurate digital twin in Isaac Sim for data generation and policy validation.'
      }
    },
    {
      id: 7,
      answer: 1, // B
      zh: {
        q: '在课程流程中，NVIDIA Cosmos Transfer 的主要作用是什么？',
        options: [
          '控制真实机械臂的电机',
          '增强仿真场景并扩展训练数据',
          '将语言指令翻译为多种语言',
          '计算机器人的正运动学'
        ],
        explanation: 'NVIDIA Cosmos Transfer 通过视频到视频生成模型对仿真画面进行视觉增强，大幅扩展训练数据的外观多样性。'
      },
      en: {
        q: 'What is the primary role of NVIDIA Cosmos Transfer in the course workflow?',
        options: [
          'Directly drive the physical robot motors',
          'Augment simulated scenes and expand training data diversity',
          'Translate task prompts into multiple spoken languages',
          'Compute forward kinematics of the robotic arm'
        ],
        explanation: 'NVIDIA Cosmos Transfer performs video-to-video scene augmentation to enrich visual diversity and scale training datasets.'
      }
    },
    {
      id: 8,
      answer: 0, // A
      zh: {
        q: '下列哪一项属于 Isaac Sim 中的域随机化操作？',
        options: [
          '改变场景的灯光、纹理和摩擦系数',
          '固定所有物体的位置和颜色',
          '删除机器人摄像头数据',
          '降低机械臂的关节数量'
        ],
        explanation: '域随机化（Domain Randomization）通过在仿真中随机变化光照、材质纹理、物体外观及物理参数来提升策略泛化能力。'
      },
      en: {
        q: 'Which of the following is an example of Domain Randomization in Isaac Sim?',
        options: [
          'Randomizing scene lighting, textures, and friction coefficients',
          'Fixing all object positions and colors permanently',
          'Deleting robot camera observations',
          'Reducing the number of joints on the robotic arm'
        ],
        explanation: 'Domain randomization varies lighting, textures, appearances, and physics parameters in simulation to improve generalization.'
      }
    },
    {
      id: 9,
      answer: 1, // B
      zh: {
        q: '域随机化能够改善模型真实环境表现的主要原因是什么？',
        options: [
          '它可以保证仿真环境与真实环境完全一致',
          '它使模型接触更多环境变化，减少对单一仿真场景的依赖',
          '它可以直接消除全部传感器误差',
          '它可以避免使用任何真实机器人数据'
        ],
        explanation: '通过让策略在训练阶段见识丰富的视觉和物理变化，模型不会过拟合于单一仿真外观，从而更稳健地迁移到真实世界。'
      },
      en: {
        q: 'Why does domain randomization improve a policy’s real-world performance?',
        options: [
          'It guarantees the simulation is 100% identical to reality',
          'It exposes the model to diverse variations, reducing overfitting to a single simulated scene',
          'It eliminates all physical sensor noise completely',
          'It removes any need for real-world robot validation'
        ],
        explanation: 'Exposing the policy to broad visual and physical variations prevents overfitting to one simulated appearance and improves real-world transfer.'
      }
    },
    {
      id: 10,
      answer: 2, // C
      zh: {
        q: '课程使用 Cosmos Transfer 进行视频到视频场景增强时，采用了哪组控制信号？',
        options: [
          'GPS定位和惯性测量',
          '语音识别和文本分类',
          'Canny边缘和SAM2分割',
          '电机电流和关节温度'
        ],
        explanation: '课程结合 Canny 边缘检测与 SAM2 语义分割作为结构控制信号，在改变场景风格的同时严格保持机械臂与物体的几何位置。'
      },
      en: {
        q: 'Which control signals are used with Cosmos Transfer for video-to-video scene augmentation in this course?',
        options: [
          'GPS positioning and IMU telemetry',
          'Speech recognition and text classification',
          'Canny edge maps and SAM2 segmentation',
          'Motor current and joint temperature'
        ],
        explanation: 'Canny edge maps and SAM2 segmentation preserve robot and object geometry while generating diverse scene appearances.'
      }
    },
    {
      id: 11,
      answer: 0, // A
      zh: {
        q: '相比只使用真实机器人采集数据，引入仿真合成数据的主要优势是什么？',
        options: [
          '可以更快地扩展数据规模和场景多样性',
          '可以取消所有真实机器人测试',
          '可以保证策略永远不会失败',
          '可以省略机器人模型和环境配置'
        ],
        explanation: '仿真合成数据能够低成本、高并发地扩展轨迹数量与场景覆盖面，同时减少真机损耗。'
      },
      en: {
        q: 'Compared with collecting data only on a physical robot, what is the main advantage of adding synthetic simulation data?',
        options: [
          'Faster scaling of dataset size and scene diversity',
          'Eliminating all real-robot testing completely',
          'Guaranteeing the policy will never fail',
          'Skipping robot modeling and environment setup'
        ],
        explanation: 'Simulation enables scalable, low-cost generation of diverse trajectories while reducing physical hardware wear.'
      }
    },
    {
      id: 12,
      answer: 1, // B
      zh: {
        q: 'GR00T 1.7 双系统架构中的 System 1 主要负责什么？',
        options: [
          '将自然语言翻译成英文',
          '根据高层表征和当前机器人状态生成连续动作',
          '对仿真场景进行纹理渲染',
          '记录摄像头标定参数'
        ],
        explanation: 'GR00T 1.7 中，System 2（VLM）负责高层视觉-语言推理，System 1（Diffusion Transformer）负责结合高层表征与本体状态高频生成连续动作。'
      },
      en: {
        q: 'In the GR00T 1.7 dual-system architecture, what is System 1 primarily responsible for?',
        options: [
          'Translating natural language prompts into English',
          'Generating continuous robot actions from high-level representations and current robot state',
          'Rendering textures inside the simulation environment',
          'Logging camera calibration parameters'
        ],
        explanation: 'System 2 (VLM) handles high-level vision-language reasoning, while System 1 (Diffusion Transformer) generates continuous motor actions.'
      }
    },
    {
      id: 13,
      answer: 0, // A
      zh: {
        q: '如果模型在仿真环境中表现良好，但部署到真实机器人后成功率明显下降，最可能的原因是什么？',
        options: [
          'Sim-to-Real差距导致真实观测和动力学分布与仿真不同',
          '真实机器人不支持任何视觉模型',
          'VLA模型只能在浏览器中运行',
          'Jetson设备无法接收摄像头图像'
        ],
        explanation: '真实世界的光照、相机噪声、电机摩擦与接触动力学和仿真存在差异，即典型的 Sim-to-Real Gap。'
      },
      en: {
        q: 'If a policy performs well in simulation but drops significantly in success rate on the real robot, what is the most likely cause?',
        options: [
          'The Sim-to-Real gap between simulated and real-world observations and dynamics',
          'Physical robots do not support vision-based models',
          'VLA models can only execute inside web browsers',
          'Jetson devices cannot receive camera images'
        ],
        explanation: 'Differences in lighting, camera noise, actuator friction, and contact physics create the Sim-to-Real gap.'
      }
    },
    {
      id: 14,
      answer: 1, // B
      zh: {
        q: '为了在 Jetson 上提升 GR00T 模型的实时推理性能，课程采用哪种流程？',
        options: [
          '将模型转换为PDF并上传云端',
          '将模型导出为ONNX，再编译为面向目标设备的TensorRT引擎',
          '将模型重新编写为HTML程序',
          '只降低摄像头分辨率，不优化模型'
        ],
        explanation: '课程将 GR00T 1.7 各模块导出为 ONNX，并在目标 Jetson（Orin/Thor）上编译为 7 个专用 TensorRT 引擎以实现低延迟边缘推理。'
      },
      en: {
        q: 'Which workflow does the course use to accelerate real-time GR00T inference on Jetson?',
        options: [
          'Convert the model to PDF and upload it to the cloud',
          'Export the model to ONNX and compile target-specific TensorRT engines',
          'Rewrite the neural network in HTML',
          'Only lower camera resolution without optimizing the model'
        ],
        explanation: 'The course exports GR00T 1.7 components to ONNX and compiles a 7-engine TensorRT bundle optimized for the target Jetson GPU.'
      }
    },
    {
      id: 15,
      answer: 2, // C
      zh: {
        q: '某个策略在固定灯光和单一桌面背景下成功率很高，但更换桌布、物体颜色和照明后表现明显下降。按照课程思路，最合理的改进方法是什么？',
        options: [
          '进一步减少训练场景的变化',
          '只增加同一固定场景的数据',
          '使用域随机化和Cosmos场景增强，并结合真实数据重新训练',
          '删除视觉输入，只保留自然语言指令'
        ],
        explanation: '结合域随机化与 Cosmos Transfer 场景增强生成多样化视觉背景，并与真实数据混合重训，能显著提升策略对环境变化的鲁棒性。'
      },
      en: {
        q: 'A policy succeeds under fixed lighting and a single tabletop background, but degrades when the tablecloth, object colors, and lighting change. Following the course methodology, what is the best improvement?',
        options: [
          'Further reduce variation in the training scenes',
          'Only collect more data in the exact same fixed scene',
          'Apply domain randomization and Cosmos scene augmentation, and retrain with real data',
          'Remove visual inputs and keep only text instructions'
        ],
        explanation: 'Using domain randomization and Cosmos Transfer augmentation alongside real demonstrations builds robustness against visual and lighting shifts.'
      }
    }
  ];

  // UI Copy Dictionary (CN / EN)
  const COPY = {
    zh: {
      badge: '课程结业认证考核',
      title: 'Physical AI 结业测试与官方证书',
      subtitle: '完成 15 道核心知识点测试，检验你对 Sim-to-Real、Isaac Sim、Cosmos Transfer、GR00T 1.7 及 Jetson TensorRT 部署的掌握程度。全部 15 题答对（100%）即可立即领取专属官方电子结业证书！',
      metaQuestions: '15 道单选题',
      metaPass: '15/15 题通过（100%）',
      metaRetake: '不限重考次数',
      metaCert: 'Seeed & NVIDIA',
      step1Title: '1. 注册 Bazaar 账号',
      step1Desc: '前往 Seeed Bazaar 免费注册开发者账号',
      step2Title: '2. 绑定账号并答题',
      step2Desc: '填写注册邮箱与证书姓名，解锁 15 道测试题',
      step3Title: '3. 通过领取证书',
      step3Desc: '全部 15 题答对即可生成并下载高清结业证书',
      registerCardBadge: '第一步 · 新用户引导',
      registerCardTitle: '还没有 Seeed Bazaar 账号？',
      registerCardDesc: '为了将结业证书与你的 Seeed 开发者身份绑定，并便于后续获取 reBot Arm 硬件套件与社区资源，请先前往 Seeed Studio Bazaar 完成免费注册。',
      registerBenefits: [
        '绑定你的 Physical AI 官方电子结业证书',
        '一站式获取 reBot Arm B601-RS 与 Jetson 开发套件',
        '接收课程更新与 Seeed 开发者社区活动通知'
      ],
      registerBtn: '前往注册 Seeed Bazaar 账号',
      registerHint: '将在新标签页打开，注册完成后回到本页填写右侧信息即可开始答题。',
      formCardBadge: '第二步 · 核验并开始答题',
      formCardTitle: '输入 Bazaar 账号信息解锁测试',
      formCardDesc: '已有或刚完成注册？填写你的 Bazaar 注册邮箱与希望显示在证书上的姓名，即可进入答题界面。',
      welcomeBack: '已识别到你上次填写的 Bazaar 账号：',
      continueQuizBtn: '直接使用此账号开始答题',
      editAccountLink: '修改账号信息',
      emailLabel: 'Seeed Bazaar 注册邮箱',
      emailPlaceholder: '例如：developer@example.com',
      nameLabel: '证书显示姓名（中文或英文）',
      namePlaceholder: '例如：张三 / Alex Chen',
      confirmCheckbox: '我已拥有或刚完成 Seeed Studio Bazaar 账号注册',
      startBtn: '验证并进入答题界面',
      errInvalidEmail: '请输入有效的 Bazaar 注册邮箱地址',
      errInvalidName: '请输入至少 2 个字符的证书显示姓名',
      errConfirmCheck: '请先勾选确认已完成 Seeed Bazaar 账号注册',
      toastVerified: '账号信息已确认，开始结业测试！',
      toastUnanswered: '还有 {n} 道题未作答，已为你定位到第一道未答题',
      boundAccountLabel: '当前绑定账号',
      switchAccountBtn: '切换账号',
      progressLabel: '答题进度',
      answeredText: '已答 {done} / {total} 题',
      submitBtn: '提交答卷并查看成绩',
      unansweredHint: '请完成全部 15 道题目后提交',
      resultPassTitle: '恭喜你通过结业测试！',
      resultFailTitle: '暂未达到通过分数线',
      resultPassDesc: '你已扎实掌握 Physical AI Sim-to-Real VLA 全链路核心知识，现在可以领取你的专属官方电子结业证书。',
      resultFailDesc: '本次答对 {score} / {total} 题，距离通过还差 {need} 题。可以查看下方错题解析后随时重新作答。',
      scoreLabel: '最终得分',
      accuracyLabel: '正确率',
      statusPass: '考核通过',
      statusFail: '未通过（需全部 15 题答对）',
      claimCertBtn: '立即领取官方结业证书',
      retakeBtn: '重新测试',
      reviewTitle: '逐题解析与回顾',
      yourAnswer: '你的选择',
      correctAnswer: '正确答案',
      correctTag: '正确',
      wrongTag: '错误',
      tocGate: '考核说明与账号验证',
      tocQuiz: '结业测试题目 (1–15)',
      tocResult: '成绩与错题解析'
    },
    en: {
      badge: 'Final Certification Assessment',
      title: 'Physical AI Final Quiz & Official Certificate',
      subtitle: 'Complete this 15-question assessment covering Sim-to-Real, Isaac Sim, Cosmos Transfer, GR00T 1.7, and Jetson TensorRT deployment. Answer all 15 questions correctly (100%) to unlock your official Certificate of Completion!',
      metaQuestions: '15 Multiple-Choice Questions',
      metaPass: '15/15 to Pass (100%)',
      metaRetake: 'Unlimited Retakes',
      metaCert: 'Seeed & NVIDIA',
      step1Title: '1. Register Bazaar Account',
      step1Desc: 'Create a free developer account on Seeed Bazaar',
      step2Title: '2. Enter Account & Take Quiz',
      step2Desc: 'Enter your registered email & name to unlock the 15 questions',
      step3Title: '3. Pass & Claim Certificate',
      step3Desc: 'Score 15/15 (100%) to generate & download your HD certificate',
      registerCardBadge: 'Step 1 · New Learners',
      registerCardTitle: 'New to Seeed Studio Bazaar?',
      registerCardDesc: 'To associate your completion certificate with your Seeed developer identity and access reBot Arm hardware kits and community resources, please register a free Seeed Bazaar account first.',
      registerBenefits: [
        'Bind your official Physical AI Certificate of Completion',
        'Access reBot Arm B601-RS & Jetson developer kits seamlessly',
        'Stay updated on new courses and Seeed developer events'
      ],
      registerBtn: 'Register on Seeed Bazaar',
      registerHint: 'Opens in a new tab. Return here after signing up and enter your account details on the right to begin.',
      formCardBadge: 'Step 2 · Verify & Unlock Quiz',
      formCardTitle: 'Enter Your Bazaar Account to Start',
      formCardDesc: 'Already have a Seeed Bazaar account or just registered? Enter your registered email and certificate display name to unlock the quiz.',
      welcomeBack: 'Recognized your saved Seeed Bazaar account:',
      continueQuizBtn: 'Continue to Quiz with This Account',
      editAccountLink: 'Change Account Info',
      emailLabel: 'Seeed Bazaar Registered Email',
      emailPlaceholder: 'e.g., developer@example.com',
      nameLabel: 'Name on Certificate',
      namePlaceholder: 'e.g., Alex Chen',
      confirmCheckbox: 'I already have or have just registered a Seeed Studio Bazaar account',
      startBtn: 'Verify & Start Assessment',
      errInvalidEmail: 'Please enter a valid Bazaar email address',
      errInvalidName: 'Please enter a certificate display name (at least 2 characters)',
      errConfirmCheck: 'Please confirm that you have a Seeed Bazaar account',
      toastVerified: 'Account verified! Good luck on the assessment.',
      toastUnanswered: '{n} question(s) remaining — scrolled to the first unanswered item.',
      boundAccountLabel: 'Bound Account',
      switchAccountBtn: 'Switch Account',
      progressLabel: 'Progress',
      answeredText: '{done} / {total} Answered',
      submitBtn: 'Submit Answers & View Score',
      unansweredHint: 'Answer all 15 questions to submit',
      resultPassTitle: 'Congratulations! You Passed!',
      resultFailTitle: 'Not Passed Yet — Keep Going!',
      resultPassDesc: 'You have demonstrated solid mastery of the Physical AI Sim-to-Real VLA pipeline. Your official Certificate of Completion is now unlocked.',
      resultFailDesc: 'You scored {score} / {total}. You need {need} more correct answer(s) to pass. Review the explanations below and retake anytime.',
      scoreLabel: 'Final Score',
      accuracyLabel: 'Accuracy',
      statusPass: 'PASSED',
      statusFail: 'NOT PASSED (Need 15/15)',
      claimCertBtn: 'Claim Official Certificate',
      retakeBtn: 'Retake Quiz',
      reviewTitle: 'Answer Review & Explanations',
      yourAnswer: 'Your Answer',
      correctAnswer: 'Correct Answer',
      correctTag: 'Correct',
      wrongTag: 'Incorrect',
      tocGate: 'Overview & Account Gate',
      tocQuiz: 'Assessment Questions (1–15)',
      tocResult: 'Score & Answer Review'
    }
  };

  // Persistent runtime state across language switches
  const state = {
    stage: 'gate', // 'gate' | 'quiz' | 'result'
    account: loadSavedAccount(),
    editingAccount: false,
    answers: {}, // { [questionId]: optionIndex }
    lastScore: null
  };

  function loadSavedAccount() {
    try {
      const raw = localStorage.getItem(QUIZ_CONFIG.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email && parsed.name) return parsed;
    } catch (e) { }
    return null;
  }

  function saveAccount(account) {
    try {
      localStorage.setItem(QUIZ_CONFIG.storageKey, JSON.stringify(account));
    } catch (e) { }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const LETTERS = ['A', 'B', 'C', 'D'];

  function render(container, lang, helpers = {}) {
    const c = COPY[lang === 'zh' ? 'zh' : 'en'];
    const showToast = helpers.showToast || (() => { });
    const trackEvent = helpers.trackEvent || (() => { });
    const onTocUpdate = helpers.onTocUpdate || (() => { });

    if (state.stage === 'gate') {
      renderGate(container, lang, c, showToast, trackEvent, onTocUpdate);
    } else if (state.stage === 'quiz') {
      renderQuiz(container, lang, c, showToast, trackEvent, onTocUpdate);
    } else {
      renderResult(container, lang, c, showToast, trackEvent, onTocUpdate);
    }
  }

  // Stage 1: Intro + Bazaar Registration Gate
  function renderGate(container, lang, c, showToast, trackEvent, onTocUpdate) {
    const hasSaved = Boolean(state.account && !state.editingAccount);
    const savedEmail = state.account ? escapeHtml(state.account.email) : '';
    const savedName = state.account ? escapeHtml(state.account.name) : '';

    container.innerHTML = `
      <div class="dli-quiz-shell" id="quiz-top">
        <!-- Hero Banner -->
        <section class="quiz-hero-card">
          <div class="quiz-hero-badge">
            <i class="fas fa-award"></i>
            <span>${c.badge}</span>
          </div>
          <h1 class="quiz-hero-title">${c.title}</h1>
          <p class="quiz-hero-subtitle">${c.subtitle}</p>

          <div class="quiz-meta-pills">
            <span class="quiz-meta-pill"><i class="fas fa-list-ol"></i> ${c.metaQuestions}</span>
            <span class="quiz-meta-pill"><i class="fas fa-check-double"></i> ${c.metaPass}</span>
            <span class="quiz-meta-pill"><i class="fas fa-redo"></i> ${c.metaRetake}</span>
            <span class="quiz-meta-pill quiz-meta-pill-gold"><i class="fas fa-certificate"></i> ${c.metaCert}</span>
          </div>

          <div class="quiz-steps-row">
            <div class="quiz-step-item active">
              <div class="quiz-step-icon"><i class="fas fa-user-plus"></i></div>
              <div>
                <div class="quiz-step-title">${c.step1Title}</div>
                <div class="quiz-step-desc">${c.step1Desc}</div>
              </div>
            </div>
            <div class="quiz-step-item">
              <div class="quiz-step-icon"><i class="fas fa-clipboard-check"></i></div>
              <div>
                <div class="quiz-step-title">${c.step2Title}</div>
                <div class="quiz-step-desc">${c.step2Desc}</div>
              </div>
            </div>
            <div class="quiz-step-item">
              <div class="quiz-step-icon"><i class="fas fa-medal"></i></div>
              <div>
                <div class="quiz-step-title">${c.step3Title}</div>
                <div class="quiz-step-desc">${c.step3Desc}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Dual Gate Cards -->
        <section class="quiz-gate-grid" id="quiz-account-gate">
          <!-- Left: Register on Bazaar -->
          <div class="quiz-gate-card quiz-register-card">
            <span class="quiz-card-tag">${c.registerCardBadge}</span>
            <h2 class="quiz-card-heading">${c.registerCardTitle}</h2>
            <p class="quiz-card-text">${c.registerCardDesc}</p>

            <ul class="quiz-benefits-list">
              ${c.registerBenefits.map(item => `<li><i class="fas fa-check-circle"></i><span>${item}</span></li>`).join('')}
            </ul>

            <a href="${QUIZ_CONFIG.bazaarRegisterUrl}" target="_blank" rel="noopener noreferrer" class="quiz-btn quiz-btn-outline quiz-btn-full" id="quiz-bazaar-register-btn">
              <i class="fas fa-external-link-alt"></i>
              <span>${c.registerBtn}</span>
            </a>
            <p class="quiz-card-hint">${c.registerHint}</p>
          </div>

          <!-- Right: Enter Account Info -->
          <div class="quiz-gate-card quiz-form-card">
            <span class="quiz-card-tag quiz-card-tag-green">${c.formCardBadge}</span>
            <h2 class="quiz-card-heading">${c.formCardTitle}</h2>
            <p class="quiz-card-text">${c.formCardDesc}</p>

            ${hasSaved ? `
              <div class="quiz-saved-account-box">
                <div class="quiz-saved-label">${c.welcomeBack}</div>
                <div class="quiz-saved-info">
                  <div><i class="fas fa-user-circle"></i> <strong>${savedName}</strong></div>
                  <div class="quiz-saved-email"><i class="fas fa-envelope"></i> ${savedEmail}</div>
                </div>
                <button type="button" class="quiz-btn quiz-btn-primary quiz-btn-full" id="quiz-continue-saved-btn">
                  <i class="fas fa-play"></i>
                  <span>${c.continueQuizBtn}</span>
                </button>
                <button type="button" class="quiz-link-btn" id="quiz-edit-account-btn">
                  <i class="fas fa-pen"></i> ${c.editAccountLink}
                </button>
              </div>
            ` : `
              <form class="quiz-account-form" id="quiz-account-form" novalidate>
                <div class="quiz-field">
                  <label for="quiz-bazaar-email">${c.emailLabel} <span class="req">*</span></label>
                  <div class="quiz-input-wrap">
                    <i class="fas fa-envelope"></i>
                    <input type="email" id="quiz-bazaar-email" required placeholder="${c.emailPlaceholder}" value="${savedEmail}" autocomplete="email">
                  </div>
                </div>

                <div class="quiz-field">
                  <label for="quiz-bazaar-name">${c.nameLabel} <span class="req">*</span></label>
                  <div class="quiz-input-wrap">
                    <i class="fas fa-id-card"></i>
                    <input type="text" id="quiz-bazaar-name" required placeholder="${c.namePlaceholder}" value="${savedName}" autocomplete="name">
                  </div>
                </div>

                <label class="quiz-checkbox-row">
                  <input type="checkbox" id="quiz-bazaar-confirm" ${state.account ? 'checked' : ''}>
                  <span>${c.confirmCheckbox}</span>
                </label>

                <div class="quiz-form-error" id="quiz-form-error" role="alert" style="display:none;"></div>

                <button type="submit" class="quiz-btn quiz-btn-primary quiz-btn-full" id="quiz-start-btn">
                  <i class="fas fa-unlock-alt"></i>
                  <span>${c.startBtn}</span>
                </button>
              </form>
            `}
          </div>
        </section>
      </div>
    `;

    // Bind events
    const regBtn = container.querySelector('#quiz-bazaar-register-btn');
    if (regBtn) {
      regBtn.addEventListener('click', () => {
        trackEvent('click_bazaar_register', { lang });
      });
    }

    const continueBtn = container.querySelector('#quiz-continue-saved-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        state.stage = 'quiz';
        trackEvent('start_quiz', { lang, returning: true });
        render(container, lang, { showToast, trackEvent, onTocUpdate });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const editBtn = container.querySelector('#quiz-edit-account-btn');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        state.editingAccount = true;
        render(container, lang, { showToast, trackEvent, onTocUpdate });
      });
    }

    const form = container.querySelector('#quiz-account-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailEl = container.querySelector('#quiz-bazaar-email');
        const nameEl = container.querySelector('#quiz-bazaar-name');
        const confirmEl = container.querySelector('#quiz-bazaar-confirm');
        const errEl = container.querySelector('#quiz-form-error');

        const showError = (msg) => {
          errEl.textContent = msg;
          errEl.style.display = 'block';
        };

        errEl.style.display = 'none';

        const result = await QUIZ_CONFIG.verifyBazaarAccount({
          email: emailEl.value,
          name: nameEl.value
        });

        if (!result.ok) {
          if (result.reason === 'invalid_email') {
            showError(c.errInvalidEmail);
            emailEl.focus();
          } else {
            showError(c.errInvalidName);
            nameEl.focus();
          }
          return;
        }

        if (!confirmEl.checked) {
          showError(c.errConfirmCheck);
          confirmEl.focus();
          return;
        }

        state.account = result.account;
        state.editingAccount = false;
        saveAccount(result.account);
        state.stage = 'quiz';

        showToast(c.toastVerified, 'success');
        trackEvent('start_quiz', { lang, returning: false });
        render(container, lang, { showToast, trackEvent, onTocUpdate });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    onTocUpdate([
      { id: 'quiz-top', text: c.title },
      { id: 'quiz-account-gate', text: c.tocGate }
    ]);
  }

  // Stage 2: Interactive 15-Question Quiz
  function renderQuiz(container, lang, c, showToast, trackEvent, onTocUpdate) {
    const lKey = lang === 'zh' ? 'zh' : 'en';
    const total = QUESTIONS.length;
    const answeredCount = Object.keys(state.answers).length;
    const pct = Math.round((answeredCount / total) * 100);
    const accName = state.account ? escapeHtml(state.account.name) : '';
    const accEmail = state.account ? escapeHtml(state.account.email) : '';

    container.innerHTML = `
      <div class="dli-quiz-shell" id="quiz-top">
        <!-- Sticky Progress & Account Bar -->
        <div class="quiz-sticky-bar">
          <div class="quiz-bar-top">
            <div class="quiz-account-pill">
              <i class="fas fa-user-check"></i>
              <span class="quiz-account-label">${c.boundAccountLabel}:</span>
              <strong>${accName}</strong>
              <span class="quiz-account-email">(${accEmail})</span>
              <button type="button" class="quiz-switch-btn" id="quiz-switch-account-btn">${c.switchAccountBtn}</button>
            </div>
            <div class="quiz-progress-text" id="quiz-progress-text">
              ${c.answeredText.replace('{done}', answeredCount).replace('{total}', total)}
            </div>
          </div>
          <div class="quiz-progress-track">
            <div class="quiz-progress-fill" id="quiz-progress-fill" style="width: ${pct}%"></div>
          </div>
          <div class="quiz-nav-dots" id="quiz-nav-dots">
            ${QUESTIONS.map(q => {
      const isDone = state.answers[q.id] !== undefined;
      return `<button type="button" class="quiz-nav-dot ${isDone ? 'answered' : ''}" data-qid="${q.id}" title="Q${q.id}">${q.id}</button>`;
    }).join('')}
          </div>
        </div>

        <!-- Questions List -->
        <div class="quiz-questions-list" id="quiz-questions-list">
          ${QUESTIONS.map((q) => {
      const qData = q[lKey];
      const selected = state.answers[q.id];
      return `
              <div class="quiz-q-card ${selected !== undefined ? 'is-answered' : ''}" id="quiz-q-${q.id}" data-qid="${q.id}">
                <div class="quiz-q-header">
                  <span class="quiz-q-num">Q${q.id}</span>
                  <h3 class="quiz-q-text">${escapeHtml(qData.q)}</h3>
                </div>
                <div class="quiz-options-grid">
                  ${qData.options.map((optText, idx) => `
                    <button type="button" class="quiz-option-btn ${selected === idx ? 'selected' : ''}" data-qid="${q.id}" data-opt="${idx}">
                      <span class="quiz-opt-letter">${LETTERS[idx]}</span>
                      <span class="quiz-opt-text">${escapeHtml(optText)}</span>
                      <i class="fas fa-check-circle quiz-opt-check"></i>
                    </button>
                  `).join('')}
                </div>
              </div>
            `;
    }).join('')}
        </div>

        <!-- Submit Footer -->
        <div class="quiz-submit-footer">
          <div class="quiz-submit-hint" id="quiz-submit-hint">
            <i class="fas fa-info-circle"></i>
            <span>${c.unansweredHint}</span>
          </div>
          <button type="button" class="quiz-btn quiz-btn-primary quiz-btn-lg" id="quiz-submit-btn">
            <i class="fas fa-paper-plane"></i>
            <span>${c.submitBtn}</span>
          </button>
        </div>
      </div>
    `;

    // Helper to refresh progress UI without full re-render
    function updateProgressUI() {
      const done = Object.keys(state.answers).length;
      const percent = Math.round((done / total) * 100);
      const progressText = container.querySelector('#quiz-progress-text');
      const progressFill = container.querySelector('#quiz-progress-fill');
      if (progressText) {
        progressText.textContent = c.answeredText.replace('{done}', done).replace('{total}', total);
      }
      if (progressFill) {
        progressFill.style.width = `${percent}%`;
      }
    }

    // Option selection
    container.querySelectorAll('.quiz-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.getAttribute('data-qid'));
        const opt = Number(btn.getAttribute('data-opt'));
        state.answers[qid] = opt;

        const card = container.querySelector(`#quiz-q-${qid}`);
        if (card) {
          card.classList.add('is-answered');
          card.classList.remove('is-missing');
          card.querySelectorAll('.quiz-option-btn').forEach(b => {
            b.classList.toggle('selected', Number(b.getAttribute('data-opt')) === opt);
          });
        }

        const dot = container.querySelector(`.quiz-nav-dot[data-qid="${qid}"]`);
        if (dot) dot.classList.add('answered');

        updateProgressUI();
      });
    });

    // Quick jump dots
    container.querySelectorAll('.quiz-nav-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const qid = dot.getAttribute('data-qid');
        const target = container.querySelector(`#quiz-q-${qid}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });

    // Switch Account button
    const switchBtn = container.querySelector('#quiz-switch-account-btn');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        state.editingAccount = true;
        state.stage = 'gate';
        render(container, lang, { showToast, trackEvent, onTocUpdate });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Submit button
    const submitBtn = container.querySelector('#quiz-submit-btn');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const unanswered = QUESTIONS.filter(q => state.answers[q.id] === undefined);
        if (unanswered.length > 0) {
          unanswered.forEach(q => {
            const card = container.querySelector(`#quiz-q-${q.id}`);
            if (card) card.classList.add('is-missing');
          });
          const firstMissing = container.querySelector(`#quiz-q-${unanswered[0].id}`);
          if (firstMissing) {
            firstMissing.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          showToast(c.toastUnanswered.replace('{n}', unanswered.length), 'error');
          return;
        }

        // Grade quiz
        let score = 0;
        QUESTIONS.forEach(q => {
          if (state.answers[q.id] === q.answer) score++;
        });
        state.lastScore = score;
        state.stage = 'result';

        try {
          localStorage.setItem(QUIZ_CONFIG.resultStorageKey, JSON.stringify({
            score,
            total,
            passed: score >= QUIZ_CONFIG.passScore,
            account: state.account,
            submittedAt: new Date().toISOString()
          }));
        } catch (e) { }

        trackEvent('submit_quiz', {
          lang,
          score,
          total,
          passed: score >= QUIZ_CONFIG.passScore
        });

        render(container, lang, { showToast, trackEvent, onTocUpdate });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    onTocUpdate([
      { id: 'quiz-top', text: c.tocQuiz },
      { id: 'quiz-q-1', text: 'Q1 – Q5' },
      { id: 'quiz-q-6', text: 'Q6 – Q10' },
      { id: 'quiz-q-11', text: 'Q11 – Q15' }
    ]);
  }

  // Stage 3: Score Result + Certificate Unlock + Review
  function renderResult(container, lang, c, showToast, trackEvent, onTocUpdate) {
    const lKey = lang === 'zh' ? 'zh' : 'en';
    const total = QUESTIONS.length;
    const score = state.lastScore !== null ? state.lastScore : 0;
    const passed = score >= QUIZ_CONFIG.passScore;
    const accuracy = Math.round((score / total) * 100);
    const need = Math.max(0, QUIZ_CONFIG.passScore - score);

    // Map score to certificate grade key supported by certificate.html
    const gradeKey = score >= 14 ? 'distinction' : 'vla_expert';
    const certName = state.account ? state.account.name : 'Physical AI Developer';
    const certUrl = `certificate.html?name=${encodeURIComponent(certName)}&grade=${gradeKey}&lang=${lKey}`;

    container.innerHTML = `
      <div class="dli-quiz-shell" id="quiz-top">
        <!-- Result Summary Card -->
        <section class="quiz-result-card ${passed ? 'is-pass' : 'is-fail'}">
          <div class="quiz-result-status">
            <i class="fas ${passed ? 'fa-trophy' : 'fa-exclamation-circle'}"></i>
            <span>${passed ? c.statusPass : c.statusFail}</span>
          </div>

          <h1 class="quiz-result-title">${passed ? c.resultPassTitle : c.resultFailTitle} <span aria-hidden="true">${passed ? '😊' : '😢'}</span></h1>
          <p class="quiz-result-desc">
            ${passed
        ? c.resultPassDesc
        : c.resultFailDesc.replace('{score}', score).replace('{total}', total).replace('{need}', need)}
          </p>

          <div class="quiz-score-metrics">
            <div class="quiz-metric-box">
              <div class="quiz-metric-val">${score} <span>/ ${total}</span></div>
              <div class="quiz-metric-lbl">${c.scoreLabel}</div>
            </div>
            <div class="quiz-metric-box">
              <div class="quiz-metric-val">${accuracy}%</div>
              <div class="quiz-metric-lbl">${c.accuracyLabel}</div>
            </div>
          </div>

          ${state.account ? `
            <div class="quiz-result-account">
              <i class="fas fa-user-check"></i>
              <span>${escapeHtml(state.account.name)} · ${escapeHtml(state.account.email)}</span>
            </div>
          ` : ''}

          <div class="quiz-result-actions">
            ${passed ? `
              <a href="${certUrl}" target="_blank" rel="noopener noreferrer" class="quiz-btn quiz-btn-gold quiz-btn-lg" id="quiz-claim-cert-btn">
                <i class="fas fa-certificate"></i>
                <span>${c.claimCertBtn}</span>
              </a>
            ` : ''}
            <button type="button" class="quiz-btn ${passed ? 'quiz-btn-outline' : 'quiz-btn-primary quiz-btn-lg'}" id="quiz-retake-btn">
              <i class="fas fa-redo"></i>
              <span>${c.retakeBtn}</span>
            </button>
          </div>
        </section>

        <!-- Detailed Review -->
        <section class="quiz-review-section" id="quiz-review-section">
          <h2 class="quiz-review-heading"><i class="fas fa-clipboard-list"></i> ${c.reviewTitle}</h2>
          <div class="quiz-review-list">
            ${QUESTIONS.map(q => {
          const qData = q[lKey];
          const userAns = state.answers[q.id];
          const isCorrect = userAns === q.answer;
          return `
                <div class="quiz-review-card ${isCorrect ? 'review-correct' : 'review-wrong'}">
                  <div class="quiz-review-top">
                    <span class="quiz-q-num">Q${q.id}</span>
                    <h3 class="quiz-q-text">${escapeHtml(qData.q)}</h3>
                    <span class="quiz-review-badge ${isCorrect ? 'badge-ok' : 'badge-err'}">
                      <i class="fas ${isCorrect ? 'fa-check' : 'fa-times'}"></i>
                      ${isCorrect ? c.correctTag : c.wrongTag}
                    </span>
                  </div>

                  <div class="quiz-review-answers">
                    <div class="quiz-ans-line ${isCorrect ? 'ans-ok' : 'ans-err'}">
                      <strong>${c.yourAnswer}:</strong>
                      <span>${userAns !== undefined ? `${LETTERS[userAns]}. ${escapeHtml(qData.options[userAns])}` : '-'}</span>
                    </div>
                    ${!isCorrect ? `
                      <div class="quiz-ans-line ans-ok">
                        <strong>${c.correctAnswer}:</strong>
                        <span>${LETTERS[q.answer]}. ${escapeHtml(qData.options[q.answer])}</span>
                      </div>
                    ` : ''}
                  </div>

                  <div class="quiz-review-exp">
                    <i class="fas fa-lightbulb"></i>
                    <span>${escapeHtml(qData.explanation)}</span>
                  </div>
                </div>
              `;
        }).join('')}
          </div>
        </section>
      </div>
    `;

    const claimBtn = container.querySelector('#quiz-claim-cert-btn');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        trackEvent('claim_certificate', { lang, score, grade: gradeKey });
      });
    }

    const retakeBtn = container.querySelector('#quiz-retake-btn');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', () => {
        state.answers = {};
        state.lastScore = null;
        state.stage = 'quiz';
        trackEvent('retake_quiz', { lang });
        render(container, lang, { showToast, trackEvent, onTocUpdate });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    onTocUpdate([
      { id: 'quiz-top', text: c.tocResult },
      { id: 'quiz-review-section', text: c.reviewTitle }
    ]);
  }

  window.DLIQuiz = {
    config: QUIZ_CONFIG,
    questions: QUESTIONS,
    render
  };
})();

