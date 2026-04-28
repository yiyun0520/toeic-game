import React, { useState, useEffect, useMemo, useRef } from 'react';
import { auth, db, googleProvider } from './firebase.js';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { Check, X, BookmarkCheck, Plus, RotateCcw, Sparkles, ChevronRight, Award, Library, Flame, Upload, AlertCircle } from 'lucide-react';

// ============================================================
// 完整 1000 字字庫(內嵌)
// 由 INSERT_VOCAB_HERE 標記處插入
// ============================================================
const FULL_VOCAB = [
  {en:"address",cn:"處理、應對",ex:"We need to address the issue immediately.",ex_cn:"我們需要立刻處理這個問題。",category:"商業動詞"},
  {en:"attend",cn:"出席、參加",ex:"All managers must attend the quarterly meeting.",ex_cn:"所有主管必須出席季度會議。",category:"商業動詞"},
  {en:"confirm",cn:"確認",ex:"Please confirm your reservation by email.",ex_cn:"請以電子郵件確認您的預約。",category:"商業動詞"},
  {en:"submit",cn:"提交、繳交",ex:"Submit the report by Friday.",ex_cn:"請在週五前提交報告。",category:"商業動詞"},
  {en:"review",cn:"審核、評論",ex:"The committee will review the proposal next week.",ex_cn:"委員會下週會審核這份提案。",category:"商業動詞"},
  {en:"process",cn:"處理",ex:"It takes 3 days to process your refund.",ex_cn:"處理退款需要 3 天。",category:"商業動詞"},
  {en:"handle",cn:"處理、操作",ex:"She handles all customer complaints.",ex_cn:"她處理所有的客戶投訴。",category:"商業動詞"},
  {en:"conduct",cn:"進行、執行",ex:"We conducted a survey last month.",ex_cn:"我們上個月進行了一項調查。",category:"商業動詞"},
  {en:"implement",cn:"實施、執行",ex:"The new policy will be implemented in July.",ex_cn:"新政策將在 7 月實施。",category:"商業動詞"},
  {en:"schedule",cn:"安排、行程",ex:"Let's schedule a follow-up meeting.",ex_cn:"我們安排一次後續會議吧。",category:"商業動詞"},
  {en:"postpone",cn:"延期",ex:"The launch was postponed due to delays.",ex_cn:"因為延誤,發表會延期了。",category:"商業動詞"},
  {en:"reschedule",cn:"重新安排",ex:"Could we reschedule for next Monday?",ex_cn:"我們可以改到下週一嗎?",category:"商業動詞"},
  {en:"cancel",cn:"取消",ex:"I had to cancel my trip last minute.",ex_cn:"我臨時取消了旅程。",category:"商業動詞"},
  {en:"extend",cn:"延長、擴展",ex:"Can we extend the deadline by a week?",ex_cn:"我們可以延長一週期限嗎?",category:"商業動詞"},
  {en:"approve",cn:"批准、核准",ex:"The board approved the merger.",ex_cn:"董事會批准了合併案。",category:"商業動詞"},
  {en:"decline",cn:"拒絕、下降",ex:"She politely declined the offer.",ex_cn:"她婉拒了邀約。",category:"商業動詞"},
  {en:"accept",cn:"接受",ex:"We accept all major credit cards.",ex_cn:"我們接受所有主要信用卡。",category:"商業動詞"},
  {en:"negotiate",cn:"協商、談判",ex:"We are negotiating the contract terms.",ex_cn:"我們正在協商合約條款。",category:"商業動詞"},
  {en:"recommend",cn:"推薦、建議",ex:"I recommend hiring an additional staff member.",ex_cn:"我建議再雇用一名員工。",category:"商業動詞"},
  {en:"announce",cn:"宣布、公告",ex:"The CEO announced his retirement.",ex_cn:"執行長宣布退休。",category:"商業動詞"},
  {en:"notify",cn:"通知",ex:"Please notify us of any changes.",ex_cn:"如有任何變更請通知我們。",category:"商業動詞"},
  {en:"inform",cn:"告知",ex:"We will inform you of the result by email.",ex_cn:"我們會以電子郵件告知結果。",category:"商業動詞"},
  {en:"request",cn:"請求、要求",ex:"She requested a refund.",ex_cn:"她要求退款。",category:"商業動詞"},
  {en:"require",cn:"需要、要求",ex:"This task requires careful attention.",ex_cn:"這項任務需要仔細留意。",category:"商業動詞"},
  {en:"provide",cn:"提供",ex:"We provide 24-hour customer service.",ex_cn:"我們提供 24 小時客服。",category:"商業動詞"},
  {en:"assist",cn:"協助",ex:"Please let me know if I can assist you.",ex_cn:"如果我能協助你請告訴我。",category:"商業動詞"},
  {en:"arrange",cn:"安排",ex:"I'll arrange transportation from the airport.",ex_cn:"我會安排機場接送。",category:"商業動詞"},
  {en:"organize",cn:"組織、籌辦",ex:"She organized a successful event.",ex_cn:"她舉辦了一場成功的活動。",category:"商業動詞"},
  {en:"coordinate",cn:"協調",ex:"He coordinates the marketing efforts.",ex_cn:"他協調行銷工作。",category:"商業動詞"},
  {en:"supervise",cn:"監督",ex:"He supervises a team of 10 engineers.",ex_cn:"他監督 10 名工程師的團隊。",category:"商業動詞"},
  {en:"evaluate",cn:"評估",ex:"We evaluate employee performance annually.",ex_cn:"我們每年評估員工績效。",category:"商業動詞"},
  {en:"assess",cn:"評估、估價",ex:"We need to assess the damage.",ex_cn:"我們需要評估損失。",category:"商業動詞"},
  {en:"examine",cn:"檢查、審查",ex:"The auditor examined the financial records.",ex_cn:"稽核員審查了財務記錄。",category:"商業動詞"},
  {en:"analyze",cn:"分析",ex:"Please analyze this data and report back.",ex_cn:"請分析這些資料後回報。",category:"商業動詞"},
  {en:"modify",cn:"修改",ex:"We need to modify the proposal.",ex_cn:"我們需要修改提案。",category:"商業動詞"},
  {en:"revise",cn:"修訂、修改",ex:"Please revise the draft by Thursday.",ex_cn:"請在週四前修訂草稿。",category:"商業動詞"},
  {en:"update",cn:"更新",ex:"I'll update the system tonight.",ex_cn:"我今晚會更新系統。",category:"商業動詞"},
  {en:"upgrade",cn:"升級",ex:"We upgraded our software last month.",ex_cn:"我們上個月升級了軟體。",category:"商業動詞"},
  {en:"install",cn:"安裝",ex:"Technicians will install the equipment.",ex_cn:"技術人員會安裝設備。",category:"商業動詞"},
  {en:"replace",cn:"替換、取代",ex:"We replaced the old printer.",ex_cn:"我們換掉了舊印表機。",category:"商業動詞"},
  {en:"repair",cn:"修理",ex:"The machine needs to be repaired.",ex_cn:"這台機器需要修理。",category:"商業動詞"},
  {en:"maintain",cn:"維護、保持",ex:"Please maintain a professional attitude.",ex_cn:"請保持專業態度。",category:"商業動詞"},
  {en:"operate",cn:"操作、營運",ex:"She knows how to operate this machine.",ex_cn:"她知道如何操作這台機器。",category:"商業動詞"},
  {en:"manage",cn:"管理",ex:"He manages five branches.",ex_cn:"他管理五家分店。",category:"商業動詞"},
  {en:"oversee",cn:"監督、管理",ex:"She oversees daily operations.",ex_cn:"她監督日常營運。",category:"商業動詞"},
  {en:"launch",cn:"推出、啟動",ex:"They will launch the new product in May.",ex_cn:"他們將在 5 月推出新產品。",category:"商業動詞"},
  {en:"expand",cn:"擴展、擴大",ex:"The company plans to expand into Asia.",ex_cn:"公司計劃擴展到亞洲。",category:"商業動詞"},
  {en:"reduce",cn:"減少",ex:"We need to reduce operating costs.",ex_cn:"我們需要降低營運成本。",category:"商業動詞"},
  {en:"increase",cn:"增加",ex:"Our revenue increased by 20%.",ex_cn:"我們的營收增長了 20%。",category:"商業動詞"},
  {en:"decrease",cn:"減少",ex:"Sales decreased last quarter.",ex_cn:"上一季銷售下降了。",category:"商業動詞"},
  {en:"attach",cn:"附加",ex:"Please attach the file to your email.",ex_cn:"請將檔案附加在郵件中。",category:"商業動詞"},
  {en:"forward",cn:"轉寄、轉交",ex:"Could you forward this email to her?",ex_cn:"你可以把這封郵件轉寄給她嗎?",category:"商業動詞"},
  {en:"circulate",cn:"傳閱",ex:"The memo will circulate among managers.",ex_cn:"這份備忘錄會在主管間傳閱。",category:"商業動詞"},
  {en:"brief",cn:"簡報、簡述",ex:"She briefed the team on the new strategy.",ex_cn:"她向團隊簡報了新策略。",category:"商業動詞"},
  {en:"clarify",cn:"澄清",ex:"Could you clarify your statement?",ex_cn:"你可以澄清你的說法嗎?",category:"商業動詞"},
  {en:"specify",cn:"明確指出",ex:"Please specify your requirements.",ex_cn:"請明確說明你的需求。",category:"商業動詞"},
  {en:"designate",cn:"指定",ex:"She was designated as team leader.",ex_cn:"她被指定為小組組長。",category:"商業動詞"},
  {en:"appoint",cn:"任命",ex:"He was appointed as the new CEO.",ex_cn:"他被任命為新任執行長。",category:"商業動詞"},
  {en:"nominate",cn:"提名",ex:"She was nominated for the award.",ex_cn:"她被提名獲獎。",category:"商業動詞"},
  {en:"dismiss",cn:"解雇、駁回",ex:"The judge dismissed the case.",ex_cn:"法官駁回了案件。",category:"商業動詞"},
  {en:"terminate",cn:"終止、解雇",ex:"We had to terminate the contract.",ex_cn:"我們必須終止合約。",category:"商業動詞"},
  {en:"suspend",cn:"暫停、停職",ex:"Operations were suspended for two days.",ex_cn:"營運暫停了兩天。",category:"商業動詞"},
  {en:"resume",cn:"恢復",ex:"We will resume work on Monday.",ex_cn:"我們週一恢復工作。",category:"商業動詞"},
  {en:"renew",cn:"更新(續約)",ex:"Don't forget to renew your subscription.",ex_cn:"別忘了續訂。",category:"商業動詞"},
  {en:"withdraw",cn:"撤回、提款",ex:"He withdrew his application.",ex_cn:"他撤回了申請。",category:"商業動詞"},
  {en:"commence",cn:"開始",ex:"The meeting will commence at 9 AM.",ex_cn:"會議將於早上 9 點開始。",category:"商業動詞"},
  {en:"initiate",cn:"發起、啟動",ex:"We initiated a new training program.",ex_cn:"我們發起了新的培訓計畫。",category:"商業動詞"},
  {en:"conclude",cn:"結束",ex:"Let's conclude this discussion.",ex_cn:"我們結束這個討論吧。",category:"商業動詞"},
  {en:"finalize",cn:"敲定、定稿",ex:"We need to finalize the agreement.",ex_cn:"我們需要敲定協議。",category:"商業動詞"},
  {en:"execute",cn:"執行",ex:"We executed the plan flawlessly.",ex_cn:"我們完美執行了計畫。",category:"商業動詞"},
  {en:"apologize",cn:"道歉",ex:"We sincerely apologize for the inconvenience.",ex_cn:"我們為造成的不便致上誠摯歉意。",category:"商業動詞"},
  {en:"compensate",cn:"補償",ex:"We will compensate you for the delay.",ex_cn:"我們將補償你延誤的損失。",category:"商業動詞"},
  {en:"resolve",cn:"解決",ex:"We resolved the issue within 24 hours.",ex_cn:"我們在 24 小時內解決了問題。",category:"商業動詞"},
  {en:"inquire",cn:"詢問",ex:"Please inquire at the front desk.",ex_cn:"請至櫃台洽詢。",category:"商業動詞"},
  {en:"complain",cn:"抱怨",ex:"Customers complained about the long wait.",ex_cn:"顧客抱怨等候時間太長。",category:"商業動詞"},
  {en:"respond",cn:"回應",ex:"Please respond by end of day.",ex_cn:"請在今天下班前回覆。",category:"商業動詞"},
  {en:"reply",cn:"回覆",ex:"I'll reply to your email tomorrow.",ex_cn:"我明天會回覆你的郵件。",category:"商業動詞"},
  {en:"satisfy",cn:"使滿意",ex:"Customer feedback is essential to satisfy clients.",ex_cn:"顧客回饋對於使客戶滿意至關重要。",category:"商業動詞"},
  {en:"convince",cn:"說服",ex:"She convinced the board to approve the plan.",ex_cn:"她說服董事會批准計畫。",category:"商業動詞"},
  {en:"persuade",cn:"說服",ex:"We persuaded him to stay.",ex_cn:"我們說服他留下。",category:"商業動詞"},
  {en:"warn",cn:"警告",ex:"We warned employees about the risks.",ex_cn:"我們警告員工注意風險。",category:"商業動詞"},
  {en:"congratulate",cn:"恭喜",ex:"I'd like to congratulate the team.",ex_cn:"我想恭喜整個團隊。",category:"商業動詞"},
  {en:"thank",cn:"感謝",ex:"Thank you for your prompt reply.",ex_cn:"感謝您的快速回覆。",category:"商業動詞"},
  {en:"rely",cn:"依賴",ex:"We rely on this supplier for materials.",ex_cn:"我們仰賴這家供應商提供材料。",category:"商業動詞"},
  {en:"depend",cn:"依賴",ex:"Success depends on teamwork.",ex_cn:"成功取決於團隊合作。",category:"商業動詞"},
  {en:"consist",cn:"由...組成",ex:"The team consists of five members.",ex_cn:"這個團隊由五人組成。",category:"商業動詞"},
  {en:"comprise",cn:"由...組成",ex:"The package comprises four items.",ex_cn:"這個套裝包含四項物品。",category:"商業動詞"},
  {en:"contain",cn:"包含",ex:"The box contains fragile items.",ex_cn:"盒子裡有易碎品。",category:"商業動詞"},
  {en:"include",cn:"包括",ex:"The price includes tax and shipping.",ex_cn:"價格含稅及運費。",category:"商業動詞"},
  {en:"involve",cn:"涉及",ex:"The job involves frequent travel.",ex_cn:"這份工作需要頻繁出差。",category:"商業動詞"},
  {en:"imply",cn:"暗示",ex:"The data implies a positive trend.",ex_cn:"資料暗示正向趨勢。",category:"商業動詞"},
  {en:"indicate",cn:"指出、顯示",ex:"Studies indicate strong demand.",ex_cn:"研究顯示需求強勁。",category:"商業動詞"},
  {en:"suggest",cn:"建議、暗示",ex:"I suggest we postpone the meeting.",ex_cn:"我建議我們延後會議。",category:"商業動詞"},
  {en:"propose",cn:"提議",ex:"He proposed a new strategy.",ex_cn:"他提議了新的策略。",category:"商業動詞"},
  {en:"hesitate",cn:"猶豫",ex:"Don't hesitate to contact me.",ex_cn:"請不吝聯絡我。",category:"商業動詞"},
  {en:"emphasize",cn:"強調",ex:"She emphasized the importance of safety.",ex_cn:"她強調安全的重要性。",category:"商業動詞"},
  {en:"highlight",cn:"強調",ex:"The report highlights key findings.",ex_cn:"報告強調了關鍵發現。",category:"商業動詞"},
  {en:"acknowledge",cn:"承認、感謝",ex:"Please acknowledge receipt of this email.",ex_cn:"請確認收到此郵件。",category:"商業動詞"},
  {en:"recognize",cn:"認可、識別",ex:"We recognize her contributions.",ex_cn:"我們認可她的貢獻。",category:"商業動詞"},
  {en:"appreciate",cn:"感激、增值",ex:"I appreciate your help.",ex_cn:"我很感激你的幫助。",category:"商業動詞"},
  {en:"dedicate",cn:"獻身、致力",ex:"She dedicates herself to research.",ex_cn:"她致力於研究。",category:"商業動詞"},
  {en:"department",cn:"部門",ex:"She works in the marketing department.",ex_cn:"她在行銷部門工作。",category:"公司營運"},
  {en:"division",cn:"部門、分部",ex:"Our overseas division is expanding.",ex_cn:"我們的海外事業部正在擴展。",category:"公司營運"},
  {en:"branch",cn:"分公司、分店",ex:"The new branch opens next month.",ex_cn:"新分店下個月開幕。",category:"公司營運"},
  {en:"headquarters",cn:"總公司",ex:"Our headquarters is located in Tokyo.",ex_cn:"我們總部位於東京。",category:"公司營運"},
  {en:"facility",cn:"設施、場所",ex:"The new facility opens next month.",ex_cn:"新設施下個月開幕。",category:"公司營運"},
  {en:"premises",cn:"場所、房地",ex:"Smoking is prohibited on the premises.",ex_cn:"場所內禁止吸菸。",category:"公司營運"},
  {en:"corporation",cn:"公司、企業",ex:"She joined a large corporation.",ex_cn:"她加入了一家大企業。",category:"公司營運"},
  {en:"firm",cn:"公司",ex:"He works for a law firm.",ex_cn:"他在律師事務所工作。",category:"公司營運"},
  {en:"enterprise",cn:"企業",ex:"It's a small enterprise with 20 staff.",ex_cn:"這是一家 20 人的小企業。",category:"公司營運"},
  {en:"executive",cn:"主管、高階管理者",ex:"Executives meet every Monday.",ex_cn:"主管們每週一開會。",category:"公司營運"},
  {en:"supervisor",cn:"主管",ex:"Report directly to your supervisor.",ex_cn:"請直接向你的主管回報。",category:"公司營運"},
  {en:"colleague",cn:"同事",ex:"My colleague will assist you.",ex_cn:"我的同事會協助你。",category:"公司營運"},
  {en:"associate",cn:"同事、夥伴",ex:"She's a senior sales associate.",ex_cn:"她是資深業務同仁。",category:"公司營運"},
  {en:"client",cn:"客戶",ex:"We have a meeting with a major client.",ex_cn:"我們和一位大客戶有會議。",category:"公司營運"},
  {en:"customer",cn:"顧客",ex:"Customer satisfaction is our priority.",ex_cn:"顧客滿意度是我們的首要任務。",category:"公司營運"},
  {en:"consumer",cn:"消費者",ex:"Consumer behavior is changing rapidly.",ex_cn:"消費者行為正快速變化。",category:"公司營運"},
  {en:"supplier",cn:"供應商",ex:"We rely on several reliable suppliers.",ex_cn:"我們仰賴幾家可靠的供應商。",category:"公司營運"},
  {en:"vendor",cn:"廠商、賣家",ex:"We hired a new vendor for office supplies.",ex_cn:"我們聘用了新的辦公用品廠商。",category:"公司營運"},
  {en:"contractor",cn:"承包商",ex:"An external contractor will install it.",ex_cn:"外部承包商會負責安裝。",category:"公司營運"},
  {en:"candidate",cn:"候選人、應徵者",ex:"We interviewed five candidates today.",ex_cn:"我們今天面試了五位應徵者。",category:"公司營運"},
  {en:"applicant",cn:"申請人",ex:"All applicants must submit a resume.",ex_cn:"所有申請人都必須提交履歷。",category:"公司營運"},
  {en:"employee",cn:"員工",ex:"All employees attended the training.",ex_cn:"所有員工都參加了培訓。",category:"公司營運"},
  {en:"employer",cn:"雇主",ex:"Her employer offers good benefits.",ex_cn:"她的雇主提供良好福利。",category:"公司營運"},
  {en:"personnel",cn:"人員、人事",ex:"Contact the personnel department.",ex_cn:"請聯絡人事部門。",category:"公司營運"},
  {en:"staff",cn:"員工(集合)",ex:"The hotel staff was very helpful.",ex_cn:"飯店員工非常幫忙。",category:"公司營運"},
  {en:"recruit",cn:"招募",ex:"We need to recruit more engineers.",ex_cn:"我們需要招募更多工程師。",category:"公司營運"},
  {en:"hire",cn:"雇用",ex:"The company hired 50 new staff.",ex_cn:"公司雇用了 50 名新員工。",category:"公司營運"},
  {en:"promote",cn:"升遷、推廣",ex:"She was promoted to senior manager.",ex_cn:"她被升任為資深經理。",category:"公司營運"},
  {en:"retire",cn:"退休",ex:"He plans to retire next year.",ex_cn:"他計劃明年退休。",category:"公司營運"},
  {en:"resign",cn:"辭職",ex:"He resigned from his position last week.",ex_cn:"他上週從職務辭職了。",category:"公司營運"},
  {en:"meeting",cn:"會議",ex:"Let's schedule a meeting for Friday.",ex_cn:"我們週五開會吧。",category:"公司營運"},
  {en:"conference",cn:"會議、研討會",ex:"She attended the annual conference.",ex_cn:"她出席了年度會議。",category:"公司營運"},
  {en:"seminar",cn:"研討會",ex:"The training seminar starts at 10 AM.",ex_cn:"培訓研討會早上 10 點開始。",category:"公司營運"},
  {en:"workshop",cn:"工作坊",ex:"I signed up for the leadership workshop.",ex_cn:"我報名了領導力工作坊。",category:"公司營運"},
  {en:"presentation",cn:"簡報",ex:"She gave an excellent presentation.",ex_cn:"她做了一場精彩的簡報。",category:"公司營運"},
  {en:"agenda",cn:"議程",ex:"What's on the agenda for today?",ex_cn:"今天的議程是什麼?",category:"公司營運"},
  {en:"minutes",cn:"會議記錄",ex:"Please take minutes of the meeting.",ex_cn:"請做會議記錄。",category:"公司營運"},
  {en:"memo",cn:"備忘錄",ex:"I'll send a memo to all departments.",ex_cn:"我會發備忘錄給各部門。",category:"公司營運"},
  {en:"document",cn:"文件",ex:"Please review this document carefully.",ex_cn:"請仔細審閱這份文件。",category:"公司營運"},
  {en:"contract",cn:"合約",ex:"We signed a three-year contract.",ex_cn:"我們簽了三年合約。",category:"公司營運"},
  {en:"agreement",cn:"協議",ex:"We reached an agreement on pricing.",ex_cn:"我們在定價上達成協議。",category:"公司營運"},
  {en:"proposal",cn:"提案",ex:"She submitted a detailed proposal.",ex_cn:"她提交了詳細的提案。",category:"公司營運"},
  {en:"project",cn:"專案",ex:"I'm managing a new project.",ex_cn:"我在管理一個新專案。",category:"公司營運"},
  {en:"deadline",cn:"期限",ex:"We have a tight deadline this week.",ex_cn:"這週期限很緊。",category:"公司營運"},
  {en:"budget",cn:"預算",ex:"The project went over budget.",ex_cn:"專案超出預算了。",category:"公司營運"},
  {en:"expense",cn:"費用、開支",ex:"Please submit your travel expenses.",ex_cn:"請提交你的差旅費用。",category:"公司營運"},
  {en:"revenue",cn:"收入、營收",ex:"Annual revenue increased by 15%.",ex_cn:"年營收增長了 15%。",category:"公司營運"},
  {en:"profit",cn:"利潤",ex:"We made a substantial profit this quarter.",ex_cn:"這一季我們獲得可觀利潤。",category:"公司營運"},
  {en:"quarter",cn:"季度",ex:"We exceeded targets in the first quarter.",ex_cn:"我們在第一季超越了目標。",category:"公司營運"},
  {en:"fiscal year",cn:"會計年度",ex:"The fiscal year ends in March.",ex_cn:"會計年度於 3 月結束。",category:"公司營運"},
  {en:"position",cn:"職位",ex:"She applied for the manager position.",ex_cn:"她應徵了經理職位。",category:"公司營運"},
  {en:"role",cn:"職務、角色",ex:"She plays a key role in the team.",ex_cn:"她在團隊中扮演關鍵角色。",category:"公司營運"},
  {en:"responsibility",cn:"責任",ex:"Please take responsibility for this task.",ex_cn:"請為這項任務負責。",category:"公司營運"},
  {en:"duty",cn:"職責",ex:"It's the manager's duty to handle this.",ex_cn:"處理這件事是經理的職責。",category:"公司營運"},
  {en:"task",cn:"任務",ex:"Please complete this task by noon.",ex_cn:"請在中午前完成此任務。",category:"公司營運"},
  {en:"assignment",cn:"任務、指派",ex:"I have a new assignment from my boss.",ex_cn:"我從老闆那裡接到新任務。",category:"公司營運"},
  {en:"qualification",cn:"資格",ex:"She has all the required qualifications.",ex_cn:"她符合所有必備資格。",category:"公司營運"},
  {en:"experience",cn:"經驗",ex:"Five years of experience is required.",ex_cn:"需要五年經驗。",category:"公司營運"},
  {en:"skill",cn:"技能",ex:"Strong communication skills are essential.",ex_cn:"良好的溝通能力是必備的。",category:"公司營運"},
  {en:"expertise",cn:"專業知識",ex:"She has expertise in digital marketing.",ex_cn:"她在數位行銷方面有專業知識。",category:"公司營運"},
  {en:"career",cn:"職涯",ex:"I'm focused on career development.",ex_cn:"我專注於職涯發展。",category:"公司營運"},
  {en:"field",cn:"領域",ex:"She's an expert in her field.",ex_cn:"她是她領域的專家。",category:"公司營運"},
  {en:"industry",cn:"產業",ex:"The tech industry is booming.",ex_cn:"科技業正蓬勃發展。",category:"公司營運"},
  {en:"sector",cn:"部門、行業",ex:"He works in the public sector.",ex_cn:"他在公部門工作。",category:"公司營運"},
  {en:"training",cn:"培訓",ex:"All new staff receive training.",ex_cn:"所有新進員工都接受培訓。",category:"公司營運"},
  {en:"orientation",cn:"新人訓練",ex:"Orientation begins on your first day.",ex_cn:"新人訓練從你上班第一天開始。",category:"公司營運"},
  {en:"benefit",cn:"福利、好處",ex:"Our company offers great benefits.",ex_cn:"我們公司提供很好的福利。",category:"公司營運"},
  {en:"compensation",cn:"薪酬",ex:"We offer competitive compensation.",ex_cn:"我們提供具競爭力的薪酬。",category:"公司營運"},
  {en:"salary",cn:"薪水(月薪)",ex:"The starting salary is competitive.",ex_cn:"起薪具競爭力。",category:"公司營運"},
  {en:"wage",cn:"工資(時薪)",ex:"Minimum wage was raised this year.",ex_cn:"今年最低工資提高了。",category:"公司營運"},
  {en:"bonus",cn:"獎金",ex:"Employees receive a year-end bonus.",ex_cn:"員工會領到年終獎金。",category:"公司營運"},
  {en:"raise",cn:"加薪",ex:"She got a raise after her promotion.",ex_cn:"她升職後加薪了。",category:"公司營運"},
  {en:"allowance",cn:"津貼",ex:"Housing allowance is included.",ex_cn:"包含住房津貼。",category:"公司營運"},
  {en:"pension",cn:"養老金",ex:"The company offers a pension plan.",ex_cn:"公司提供退休金計畫。",category:"公司營運"},
  {en:"insurance",cn:"保險",ex:"Health insurance is provided.",ex_cn:"提供健康保險。",category:"公司營運"},
  {en:"leave",cn:"休假",ex:"She took sick leave yesterday.",ex_cn:"她昨天請了病假。",category:"公司營運"},
  {en:"vacation",cn:"假期",ex:"I'm on vacation next week.",ex_cn:"我下週休假。",category:"公司營運"},
  {en:"absence",cn:"缺席",ex:"Please report any absence to HR.",ex_cn:"請向人資回報缺席。",category:"公司營運"},
  {en:"overtime",cn:"加班",ex:"We worked overtime to meet the deadline.",ex_cn:"我們為了趕期限加班。",category:"公司營運"},
  {en:"shift",cn:"輪班",ex:"She works the night shift.",ex_cn:"她值夜班。",category:"公司營運"},
  {en:"performance",cn:"績效、表現",ex:"Performance review is next week.",ex_cn:"下週是績效考核。",category:"公司營運"},
  {en:"productivity",cn:"生產力",ex:"We need to improve productivity.",ex_cn:"我們需要提升生產力。",category:"公司營運"},
  {en:"efficiency",cn:"效率",ex:"Automation increased our efficiency.",ex_cn:"自動化提升了我們的效率。",category:"公司營運"},
  {en:"achievement",cn:"成就",ex:"It's a major achievement for the team.",ex_cn:"這對團隊是重大成就。",category:"公司營運"},
  {en:"goal",cn:"目標",ex:"We exceeded our sales goal.",ex_cn:"我們超越了銷售目標。",category:"公司營運"},
  {en:"objective",cn:"目標",ex:"Our main objective is growth.",ex_cn:"我們主要目標是成長。",category:"公司營運"},
  {en:"target",cn:"目標、指標",ex:"We hit our quarterly target.",ex_cn:"我們達到了季度目標。",category:"公司營運"},
  {en:"strategy",cn:"策略",ex:"We need a new marketing strategy.",ex_cn:"我們需要新的行銷策略。",category:"公司營運"},
  {en:"approach",cn:"方法、途徑",ex:"Let's try a different approach.",ex_cn:"我們試試不同的方法。",category:"公司營運"},
  {en:"method",cn:"方法",ex:"This method has proven effective.",ex_cn:"這個方法已證實有效。",category:"公司營運"},
  {en:"procedure",cn:"程序",ex:"Follow the safety procedure carefully.",ex_cn:"請仔細遵守安全程序。",category:"公司營運"},
  {en:"policy",cn:"政策",ex:"Read our return policy carefully.",ex_cn:"請仔細閱讀我們的退貨政策。",category:"公司營運"},
  {en:"regulation",cn:"規定",ex:"All staff must follow the regulations.",ex_cn:"所有員工都必須遵守規定。",category:"公司營運"},
  {en:"guideline",cn:"指導方針",ex:"Please follow these guidelines.",ex_cn:"請遵守這些準則。",category:"公司營運"},
  {en:"standard",cn:"標準",ex:"We maintain the highest industry standards.",ex_cn:"我們維持最高的業界標準。",category:"公司營運"},
  {en:"requirement",cn:"要求",ex:"All applicants must meet the requirements.",ex_cn:"所有申請人都必須符合要求。",category:"公司營運"},
  {en:"feedback",cn:"回饋意見",ex:"Your feedback is appreciated.",ex_cn:"感謝您的回饋。",category:"公司營運"},
  {en:"evaluation",cn:"評估、評鑑",ex:"Annual evaluations begin in December.",ex_cn:"年度評估從 12 月開始。",category:"公司營運"},
  {en:"vacancy",cn:"職缺",ex:"There's a vacancy in the sales team.",ex_cn:"業務團隊有一個職缺。",category:"公司營運"},
  {en:"opening",cn:"職缺、開幕",ex:"We have a job opening for engineers.",ex_cn:"我們有工程師職缺。",category:"公司營運"},
  {en:"résumé",cn:"履歷",ex:"Please submit your résumé online.",ex_cn:"請線上提交履歷。",category:"公司營運"},
  {en:"interview",cn:"面試",ex:"I have an interview tomorrow.",ex_cn:"我明天有面試。",category:"公司營運"},
  {en:"product",cn:"產品",ex:"We launched three new products.",ex_cn:"我們推出了三項新產品。",category:"商品交易"},
  {en:"item",cn:"物品、項目",ex:"This item is currently out of stock.",ex_cn:"此商品目前缺貨。",category:"商品交易"},
  {en:"merchandise",cn:"商品",ex:"All merchandise is on sale this weekend.",ex_cn:"本週末所有商品特價。",category:"商品交易"},
  {en:"goods",cn:"貨物",ex:"Imported goods take longer to ship.",ex_cn:"進口貨物運送較久。",category:"商品交易"},
  {en:"inventory",cn:"庫存",ex:"We need to take inventory tomorrow.",ex_cn:"我們明天要盤點庫存。",category:"商品交易"},
  {en:"stock",cn:"庫存",ex:"The item is currently out of stock.",ex_cn:"該商品目前缺貨。",category:"商品交易"},
  {en:"shipment",cn:"出貨、貨物",ex:"The shipment arrived two days late.",ex_cn:"貨物晚到了兩天。",category:"商品交易"},
  {en:"delivery",cn:"送達、交付",ex:"Free delivery on orders over $50.",ex_cn:"訂單滿 50 美元免運。",category:"商品交易"},
  {en:"order",cn:"訂單",ex:"I'd like to place a large order.",ex_cn:"我想下一個大訂單。",category:"商品交易"},
  {en:"purchase",cn:"購買",ex:"Please keep your purchase receipt.",ex_cn:"請保留您的購買收據。",category:"商品交易"},
  {en:"invoice",cn:"發票、請款單",ex:"The invoice will be sent by email.",ex_cn:"發票將以電子郵件寄送。",category:"商品交易"},
  {en:"receipt",cn:"收據",ex:"Keep your receipt for returns.",ex_cn:"請保留收據以便退貨。",category:"商品交易"},
  {en:"refund",cn:"退款",ex:"You can request a refund within 30 days.",ex_cn:"你可以在 30 天內申請退款。",category:"商品交易"},
  {en:"exchange",cn:"交換",ex:"We allow exchanges with original packaging.",ex_cn:"我們允許原包裝換貨。",category:"商品交易"},
  {en:"warranty",cn:"保固",ex:"All products come with a one-year warranty.",ex_cn:"所有產品都有一年保固。",category:"商品交易"},
  {en:"guarantee",cn:"保證",ex:"We guarantee our products' quality.",ex_cn:"我們保證產品品質。",category:"商品交易"},
  {en:"discount",cn:"折扣",ex:"Members get a 10% discount.",ex_cn:"會員享有 9 折優惠。",category:"商品交易"},
  {en:"sale",cn:"特價、銷售",ex:"The sale ends this Sunday.",ex_cn:"特價活動本週日結束。",category:"商品交易"},
  {en:"promotion",cn:"促銷、升遷",ex:"The promotion runs until end of month.",ex_cn:"促銷活動到月底為止。",category:"商品交易"},
  {en:"advertisement",cn:"廣告",ex:"We placed an advertisement in the magazine.",ex_cn:"我們在雜誌上刊登了廣告。",category:"商品交易"},
  {en:"campaign",cn:"活動",ex:"The marketing campaign was very successful.",ex_cn:"行銷活動非常成功。",category:"商品交易"},
  {en:"brand",cn:"品牌",ex:"It's a well-known brand worldwide.",ex_cn:"這是全球知名品牌。",category:"商品交易"},
  {en:"label",cn:"標籤",ex:"Check the label for ingredients.",ex_cn:"請查看標籤上的成分。",category:"商品交易"},
  {en:"package",cn:"包裝、套裝",ex:"Please handle the package with care.",ex_cn:"請小心搬運包裹。",category:"商品交易"},
  {en:"shipping",cn:"運輸、運費",ex:"Free shipping on all orders today.",ex_cn:"今日所有訂單免運費。",category:"商品交易"},
  {en:"freight",cn:"運費、貨運",ex:"Freight charges are extra.",ex_cn:"運費另計。",category:"商品交易"},
  {en:"warehouse",cn:"倉庫",ex:"The warehouse is fully stocked.",ex_cn:"倉庫存貨充足。",category:"商品交易"},
  {en:"retail",cn:"零售",ex:"The retail price is $99.",ex_cn:"零售價是 99 美元。",category:"商品交易"},
  {en:"wholesale",cn:"批發",ex:"We offer wholesale prices to retailers.",ex_cn:"我們提供零售商批發價。",category:"商品交易"},
  {en:"distribute",cn:"分發、批發",ex:"We distribute products across Asia.",ex_cn:"我們在亞洲各地配銷產品。",category:"商品交易"},
  {en:"supply",cn:"供應",ex:"We supply parts to major manufacturers.",ex_cn:"我們供應零件給主要製造商。",category:"商品交易"},
  {en:"demand",cn:"需求",ex:"There's high demand for this product.",ex_cn:"這個產品需求很高。",category:"商品交易"},
  {en:"price",cn:"價格",ex:"The price has been reduced by 20%.",ex_cn:"價格已降低 20%。",category:"商品交易"},
  {en:"cost",cn:"成本",ex:"We need to reduce production costs.",ex_cn:"我們需要降低生產成本。",category:"商品交易"},
  {en:"fee",cn:"費用",ex:"There's a service fee of $5.",ex_cn:"有 5 美元的服務費。",category:"商品交易"},
  {en:"charge",cn:"收費",ex:"We charge extra for express delivery.",ex_cn:"快遞需另收費用。",category:"商品交易"},
  {en:"payment",cn:"付款",ex:"What's your preferred payment method?",ex_cn:"您偏好的付款方式是?",category:"商品交易"},
  {en:"installment",cn:"分期付款",ex:"Pay in 12 monthly installments.",ex_cn:"分 12 個月付款。",category:"商品交易"},
  {en:"transaction",cn:"交易",ex:"The transaction was completed online.",ex_cn:"交易在線上完成。",category:"商品交易"},
  {en:"account",cn:"帳戶",ex:"Please log into your account.",ex_cn:"請登入您的帳戶。",category:"商品交易"},
  {en:"balance",cn:"結餘、餘額",ex:"Check your account balance online.",ex_cn:"請線上查詢帳戶餘額。",category:"商品交易"},
  {en:"fund",cn:"資金",ex:"We need to secure additional funds.",ex_cn:"我們需要確保額外資金。",category:"商品交易"},
  {en:"investment",cn:"投資",ex:"It's a wise long-term investment.",ex_cn:"這是明智的長期投資。",category:"商品交易"},
  {en:"asset",cn:"資產",ex:"Property is a valuable asset.",ex_cn:"房地產是寶貴資產。",category:"商品交易"},
  {en:"liability",cn:"負債、責任",ex:"We need to reduce our liabilities.",ex_cn:"我們需要降低負債。",category:"商品交易"},
  {en:"margin",cn:"利潤率、邊距",ex:"Our profit margin is increasing.",ex_cn:"我們的利潤率正在提升。",category:"商品交易"},
  {en:"earnings",cn:"收入、盈利",ex:"Quarterly earnings exceeded expectations.",ex_cn:"季度盈利超出預期。",category:"商品交易"},
  {en:"loss",cn:"損失",ex:"We suffered a financial loss this quarter.",ex_cn:"我們這季有財務損失。",category:"商品交易"},
  {en:"growth",cn:"成長",ex:"We achieved record growth this year.",ex_cn:"我們今年達到創紀錄的成長。",category:"商品交易"},
  {en:"turnover",cn:"營業額、人員流動",ex:"Employee turnover is high in this industry.",ex_cn:"這個行業員工流動率很高。",category:"商品交易"},
  {en:"market",cn:"市場、行銷",ex:"We're entering a new market.",ex_cn:"我們正進入新市場。",category:"商品交易"},
  {en:"marketing",cn:"行銷",ex:"Digital marketing is essential.",ex_cn:"數位行銷至關重要。",category:"商品交易"},
  {en:"advertising",cn:"廣告業",ex:"Advertising costs have risen.",ex_cn:"廣告費用上升了。",category:"商品交易"},
  {en:"publicity",cn:"宣傳、知名度",ex:"The event generated lots of publicity.",ex_cn:"這場活動帶來大量曝光。",category:"商品交易"},
  {en:"publication",cn:"出版品",ex:"It's a monthly publication.",ex_cn:"這是月刊。",category:"商品交易"},
  {en:"press",cn:"媒體、新聞",ex:"We issued a press release.",ex_cn:"我們發布了新聞稿。",category:"商品交易"},
  {en:"media",cn:"媒體",ex:"Social media is changing marketing.",ex_cn:"社群媒體正改變行銷。",category:"商品交易"},
  {en:"broadcast",cn:"廣播、播送",ex:"The interview will be broadcast live.",ex_cn:"訪談將現場直播。",category:"商品交易"},
  {en:"circulation",cn:"發行量",ex:"The magazine has wide circulation.",ex_cn:"這本雜誌發行量很大。",category:"商品交易"},
  {en:"subscription",cn:"訂閱",ex:"Cancel your subscription anytime.",ex_cn:"可隨時取消訂閱。",category:"商品交易"},
  {en:"subscribe",cn:"訂閱",ex:"Subscribe to our newsletter.",ex_cn:"請訂閱我們的電子報。",category:"商品交易"},
  {en:"readership",cn:"讀者群",ex:"The blog has a growing readership.",ex_cn:"這個部落格讀者群在成長。",category:"商品交易"},
  {en:"viewer",cn:"觀眾",ex:"Viewers can vote online.",ex_cn:"觀眾可以線上投票。",category:"商品交易"},
  {en:"audience",cn:"觀眾、聽眾",ex:"Our target audience is young professionals.",ex_cn:"我們的目標受眾是年輕專業人士。",category:"商品交易"},
  {en:"survey",cn:"調查",ex:"Please complete this customer survey.",ex_cn:"請完成這份顧客調查。",category:"商品交易"},
  {en:"questionnaire",cn:"問卷",ex:"Fill out the questionnaire online.",ex_cn:"請線上填寫問卷。",category:"商品交易"},
  {en:"respondent",cn:"受訪者",ex:"Most respondents preferred option A.",ex_cn:"大多數受訪者偏好選項 A。",category:"商品交易"},
  {en:"trend",cn:"趨勢",ex:"We need to follow market trends.",ex_cn:"我們需要跟上市場趨勢。",category:"商品交易"},
  {en:"preference",cn:"偏好",ex:"Customer preferences are changing.",ex_cn:"顧客偏好正在改變。",category:"商品交易"},
  {en:"loyalty",cn:"忠誠度",ex:"Brand loyalty is hard to build.",ex_cn:"品牌忠誠度難以建立。",category:"商品交易"},
  {en:"awareness",cn:"認知、意識",ex:"Brand awareness has increased.",ex_cn:"品牌認知度提升了。",category:"商品交易"},
  {en:"reputation",cn:"聲譽",ex:"The company has a good reputation.",ex_cn:"這家公司聲譽良好。",category:"商品交易"},
  {en:"image",cn:"形象",ex:"We're improving our brand image.",ex_cn:"我們在改善品牌形象。",category:"商品交易"},
  {en:"slogan",cn:"標語",ex:"Their slogan is catchy and memorable.",ex_cn:"他們的標語朗朗上口。",category:"商品交易"},
  {en:"logo",cn:"商標",ex:"We need to redesign the logo.",ex_cn:"我們需要重新設計商標。",category:"商品交易"},
  {en:"complaint",cn:"投訴",ex:"We take all complaints seriously.",ex_cn:"我們認真看待所有投訴。",category:"商品交易"},
  {en:"issue",cn:"問題",ex:"We need to resolve this issue.",ex_cn:"我們需要解決這個問題。",category:"商品交易"},
  {en:"problem",cn:"問題",ex:"There's a technical problem with the server.",ex_cn:"伺服器有技術問題。",category:"商品交易"},
  {en:"concern",cn:"擔憂、關切",ex:"We share your concerns about safety.",ex_cn:"我們和你一樣關心安全問題。",category:"商品交易"},
  {en:"inquiry",cn:"詢問",ex:"Please direct your inquiries to support.",ex_cn:"請將詢問轉至客服。",category:"商品交易"},
  {en:"response",cn:"回應",ex:"We received a quick response.",ex_cn:"我們收到快速回應。",category:"商品交易"},
  {en:"solution",cn:"解決方案",ex:"We need to find a solution fast.",ex_cn:"我們需要快點找解決方案。",category:"商品交易"},
  {en:"apology",cn:"道歉",ex:"Please accept our sincere apology.",ex_cn:"請接受我們誠摯的歉意。",category:"商品交易"},
  {en:"dissatisfied",cn:"不滿意的",ex:"She was dissatisfied with the service.",ex_cn:"她對服務不滿意。",category:"商品交易"},
  {en:"disappointed",cn:"失望的",ex:"We're disappointed with the results.",ex_cn:"我們對結果感到失望。",category:"商品交易"},
  {en:"frustrated",cn:"沮喪的",ex:"The user was frustrated with the system.",ex_cn:"使用者對系統感到沮喪。",category:"商品交易"},
  {en:"hotline",cn:"客服專線",ex:"Call our 24-hour hotline.",ex_cn:"請撥打我們的 24 小時專線。",category:"商品交易"},
  {en:"call center",cn:"客服中心",ex:"The call center is open 24/7.",ex_cn:"客服中心 24 小時營業。",category:"商品交易"},
  {en:"representative",cn:"代表、客服",ex:"A customer representative will assist you.",ex_cn:"客服代表將為你服務。",category:"商品交易"},
  {en:"agent",cn:"代理人、客服",ex:"Speak with our service agent.",ex_cn:"請與我們的服務人員對話。",category:"商品交易"},
  {en:"operator",cn:"接線生、操作員",ex:"The operator will connect you.",ex_cn:"接線生會幫你接通。",category:"商品交易"},
  {en:"complimentary",cn:"免費的",ex:"Enjoy a complimentary breakfast.",ex_cn:"享用免費早餐。",category:"商品交易"},
  {en:"manufacturer",cn:"製造商",ex:"It's made by a leading manufacturer.",ex_cn:"這由領先的製造商製造。",category:"商品交易"},
  {en:"import",cn:"進口",ex:"We import goods from Europe.",ex_cn:"我們從歐洲進口商品。",category:"商品交易"},
  {en:"export",cn:"出口",ex:"Japan exports cars worldwide.",ex_cn:"日本將汽車出口到全球。",category:"商品交易"},
  {en:"customs",cn:"海關",ex:"Customs clearance takes 2 days.",ex_cn:"通關需要 2 天。",category:"商品交易"},
  {en:"cargo",cn:"貨物",ex:"The cargo is being unloaded.",ex_cn:"貨物正在卸載。",category:"商品交易"},
  {en:"transport",cn:"運輸",ex:"We transport goods across Asia.",ex_cn:"我們在亞洲各地運輸貨物。",category:"商品交易"},
  {en:"logistics",cn:"物流",ex:"Our logistics team is excellent.",ex_cn:"我們的物流團隊很優秀。",category:"商品交易"},
  {en:"distribution",cn:"配送",ex:"The distribution center opens at 8 AM.",ex_cn:"配送中心早上 8 點開門。",category:"商品交易"},
  {en:"rental",cn:"租賃",ex:"We offer car rental services.",ex_cn:"我們提供租車服務。",category:"商品交易"},
  {en:"travel",cn:"旅行",ex:"I travel for business frequently.",ex_cn:"我經常出差旅行。",category:"旅遊出差"},
  {en:"trip",cn:"旅程",ex:"Have a safe trip!",ex_cn:"祝旅途平安!",category:"旅遊出差"},
  {en:"journey",cn:"旅程",ex:"It was a long journey.",ex_cn:"那是漫長的旅程。",category:"旅遊出差"},
  {en:"excursion",cn:"短程旅遊",ex:"We took a day excursion.",ex_cn:"我們安排了一日遊。",category:"旅遊出差"},
  {en:"tour",cn:"觀光",ex:"Join our guided tour.",ex_cn:"加入我們的導覽行程。",category:"旅遊出差"},
  {en:"tourist",cn:"觀光客",ex:"Tourists flock to this attraction.",ex_cn:"觀光客湧向這個景點。",category:"旅遊出差"},
  {en:"attraction",cn:"景點",ex:"It's a popular tourist attraction.",ex_cn:"這是熱門觀光景點。",category:"旅遊出差"},
  {en:"sightseeing",cn:"觀光",ex:"We went sightseeing yesterday.",ex_cn:"我們昨天去觀光。",category:"旅遊出差"},
  {en:"souvenir",cn:"紀念品",ex:"I bought souvenirs for everyone.",ex_cn:"我為大家買了紀念品。",category:"旅遊出差"},
  {en:"guidebook",cn:"旅遊書",ex:"The guidebook recommends this restaurant.",ex_cn:"旅遊書推薦這家餐廳。",category:"旅遊出差"},
  {en:"passport",cn:"護照",ex:"Make sure your passport is valid.",ex_cn:"確認你的護照有效。",category:"旅遊出差"},
  {en:"visa",cn:"簽證",ex:"Apply for a visa in advance.",ex_cn:"請提早申請簽證。",category:"旅遊出差"},
  {en:"flight",cn:"航班",ex:"Our flight has been delayed.",ex_cn:"我們的班機延誤了。",category:"旅遊出差"},
  {en:"airline",cn:"航空公司",ex:"The airline offers free meals.",ex_cn:"這家航空公司提供免費餐點。",category:"旅遊出差"},
  {en:"airport",cn:"機場",ex:"Meet me at the airport.",ex_cn:"在機場與我會合。",category:"旅遊出差"},
  {en:"departure",cn:"出發、離港",ex:"Our departure time is 9:30 AM.",ex_cn:"我們的出發時間是早上 9:30。",category:"旅遊出差"},
  {en:"arrival",cn:"抵達",ex:"Check the arrival time on the board.",ex_cn:"請看告示板上的抵達時間。",category:"旅遊出差"},
  {en:"layover",cn:"中途停留",ex:"We had a long layover in Hong Kong.",ex_cn:"我們在香港有長時間轉機。",category:"旅遊出差"},
  {en:"connecting flight",cn:"轉機航班",ex:"I missed my connecting flight.",ex_cn:"我錯過了轉機。",category:"旅遊出差"},
  {en:"boarding pass",cn:"登機證",ex:"Show your boarding pass at the gate.",ex_cn:"在登機門出示登機證。",category:"旅遊出差"},
  {en:"luggage",cn:"行李",ex:"Please check your luggage at the counter.",ex_cn:"請在櫃檯托運行李。",category:"旅遊出差"},
  {en:"baggage",cn:"行李",ex:"Pick up your baggage at carousel 3.",ex_cn:"請至 3 號行李轉盤領取行李。",category:"旅遊出差"},
  {en:"accommodation",cn:"住宿",ex:"The company will provide accommodation.",ex_cn:"公司會提供住宿。",category:"旅遊出差"},
  {en:"lodging",cn:"住宿",ex:"Lodging expenses are reimbursed.",ex_cn:"住宿費用可報銷。",category:"旅遊出差"},
  {en:"reservation",cn:"預約、訂位",ex:"I made a reservation for two.",ex_cn:"我訂了兩位。",category:"旅遊出差"},
  {en:"booking",cn:"預訂",ex:"Online booking is faster.",ex_cn:"線上預訂比較快。",category:"旅遊出差"},
  {en:"attendee",cn:"出席者",ex:"There were 200 attendees at the conference.",ex_cn:"會議有 200 位出席者。",category:"旅遊出差"},
  {en:"participant",cn:"參與者",ex:"All participants will receive a certificate.",ex_cn:"所有參與者都會收到證書。",category:"旅遊出差"},
  {en:"speaker",cn:"演講者",ex:"The keynote speaker is impressive.",ex_cn:"主題演講者令人印象深刻。",category:"旅遊出差"},
  {en:"keynote",cn:"主題演講",ex:"His keynote speech inspired everyone.",ex_cn:"他的主題演講啟發了大家。",category:"旅遊出差"},
  {en:"venue",cn:"場地",ex:"The venue is conveniently located downtown.",ex_cn:"場地位於市中心,交通便利。",category:"旅遊出差"},
  {en:"auditorium",cn:"禮堂、聽眾席",ex:"The auditorium seats 500 people.",ex_cn:"禮堂可容納 500 人。",category:"旅遊出差"},
  {en:"ballroom",cn:"宴會廳",ex:"We booked the hotel ballroom.",ex_cn:"我們訂了飯店的宴會廳。",category:"旅遊出差"},
  {en:"banquet",cn:"宴會",ex:"The annual banquet is next Friday.",ex_cn:"年度宴會在下週五。",category:"旅遊出差"},
  {en:"reception",cn:"接待、酒會",ex:"The welcome reception starts at 6 PM.",ex_cn:"歡迎酒會於下午 6 點開始。",category:"旅遊出差"},
  {en:"itinerary",cn:"行程表",ex:"I'll send you the travel itinerary tomorrow.",ex_cn:"我明天傳行程表給你。",category:"旅遊出差"},
  {en:"destination",cn:"目的地",ex:"Tokyo is a popular destination for tourists.",ex_cn:"東京是熱門的旅遊目的地。",category:"旅遊出差"},
  {en:"transportation",cn:"交通",ex:"Public transportation is convenient here.",ex_cn:"這裡的大眾運輸很方便。",category:"旅遊出差"},
  {en:"commute",cn:"通勤",ex:"I commute by train every day.",ex_cn:"我每天搭電車通勤。",category:"旅遊出差"},
  {en:"commuter",cn:"通勤者",ex:"Morning commuters fill the trains.",ex_cn:"早晨通勤族擠滿電車。",category:"旅遊出差"},
  {en:"subway",cn:"地鐵",ex:"Take the subway to the museum.",ex_cn:"搭地鐵到博物館。",category:"旅遊出差"},
  {en:"railway",cn:"鐵路",ex:"The railway station is across the street.",ex_cn:"火車站就在對街。",category:"旅遊出差"},
  {en:"platform",cn:"月台",ex:"The train arrives at platform 3.",ex_cn:"列車進站於 3 號月台。",category:"旅遊出差"},
  {en:"fare",cn:"車資",ex:"What's the bus fare?",ex_cn:"公車費多少?",category:"旅遊出差"},
  {en:"vehicle",cn:"車輛",ex:"The company provides a vehicle.",ex_cn:"公司提供車輛。",category:"旅遊出差"},
  {en:"traffic",cn:"交通",ex:"Traffic is heavy this morning.",ex_cn:"今天早上交通很塞。",category:"旅遊出差"},
  {en:"congestion",cn:"壅塞",ex:"Traffic congestion is a major issue.",ex_cn:"交通壅塞是個大問題。",category:"旅遊出差"},
  {en:"detour",cn:"繞道",ex:"Take a detour due to construction.",ex_cn:"因施工請繞道。",category:"旅遊出差"},
  {en:"highway",cn:"公路",ex:"Take the highway to save time.",ex_cn:"走公路比較省時間。",category:"旅遊出差"},
  {en:"check-in",cn:"辦理入住",ex:"Check-in time is 3 PM.",ex_cn:"入住時間為下午 3 點。",category:"旅遊出差"},
  {en:"check-out",cn:"辦理退房",ex:"Late check-out is available upon request.",ex_cn:"可申請延遲退房。",category:"旅遊出差"},
  {en:"front desk",cn:"櫃台",ex:"Ask the front desk for help.",ex_cn:"請向櫃台尋求協助。",category:"旅遊出差"},
  {en:"concierge",cn:"禮賓部",ex:"The concierge can recommend restaurants.",ex_cn:"禮賓部可推薦餐廳。",category:"旅遊出差"},
  {en:"lobby",cn:"大廳",ex:"Meet me in the hotel lobby.",ex_cn:"在飯店大廳與我會合。",category:"旅遊出差"},
  {en:"suite",cn:"套房",ex:"We booked an executive suite.",ex_cn:"我們訂了行政套房。",category:"旅遊出差"},
  {en:"amenities",cn:"設施、便利設施",ex:"The hotel offers great amenities.",ex_cn:"這家飯店設施很好。",category:"旅遊出差"},
  {en:"housekeeping",cn:"客房服務",ex:"Housekeeping cleans daily.",ex_cn:"客房服務每日打掃。",category:"旅遊出差"},
  {en:"room service",cn:"客房送餐",ex:"Order room service for dinner.",ex_cn:"點客房送餐當晚餐。",category:"旅遊出差"},
  {en:"wake-up call",cn:"晨喚服務",ex:"Request a wake-up call at 7 AM.",ex_cn:"請預約早上 7 點晨喚。",category:"旅遊出差"},
  {en:"availability",cn:"可用性",ex:"Check room availability online.",ex_cn:"請線上查詢空房。",category:"旅遊出差"},
  {en:"rate",cn:"費率",ex:"The discounted rate is $99 per night.",ex_cn:"折扣價每晚 99 美元。",category:"旅遊出差"},
  {en:"voucher",cn:"兌換券",ex:"Use this voucher for a free meal.",ex_cn:"用這張券可免費用餐。",category:"旅遊出差"},
  {en:"conference room",cn:"會議室",ex:"Book the conference room for tomorrow.",ex_cn:"請預訂明天的會議室。",category:"旅遊出差"},
  {en:"valet",cn:"代客泊車",ex:"Valet parking is complimentary.",ex_cn:"代客泊車免費。",category:"旅遊出差"},
  {en:"Wi-Fi",cn:"無線網路",ex:"Free Wi-Fi is available throughout the hotel.",ex_cn:"飯店全館提供免費 Wi-Fi。",category:"旅遊出差"},
  {en:"minibar",cn:"迷你吧",ex:"Minibar items are charged separately.",ex_cn:"迷你吧物品另計費用。",category:"旅遊出差"},
  {en:"restaurant",cn:"餐廳",ex:"I made a reservation at a restaurant.",ex_cn:"我預約了餐廳。",category:"旅遊出差"},
  {en:"cafeteria",cn:"自助餐廳",ex:"Lunch is available in the cafeteria.",ex_cn:"午餐在自助餐廳供應。",category:"旅遊出差"},
  {en:"catering",cn:"外燴、外送餐",ex:"We hired a catering service for the event.",ex_cn:"我們為活動雇用了外燴。",category:"旅遊出差"},
  {en:"menu",cn:"菜單",ex:"May I see the menu, please?",ex_cn:"可以給我菜單嗎?",category:"旅遊出差"},
  {en:"dish",cn:"菜餚",ex:"This is their signature dish.",ex_cn:"這是他們的招牌菜。",category:"旅遊出差"},
  {en:"course",cn:"(餐)一道菜",ex:"We had a three-course meal.",ex_cn:"我們吃了三道菜套餐。",category:"旅遊出差"},
  {en:"appetizer",cn:"開胃菜",ex:"Would you like an appetizer?",ex_cn:"您要點開胃菜嗎?",category:"旅遊出差"},
  {en:"entrée",cn:"主菜",ex:"What's your main entrée?",ex_cn:"你的主菜是什麼?",category:"旅遊出差"},
  {en:"dessert",cn:"甜點",ex:"Save room for dessert.",ex_cn:"留點空間吃甜點。",category:"旅遊出差"},
  {en:"beverage",cn:"飲料",ex:"Beverages are sold separately.",ex_cn:"飲料另外販售。",category:"旅遊出差"},
  {en:"server",cn:"服務生",ex:"Our server was very attentive.",ex_cn:"我們的服務生很細心。",category:"旅遊出差"},
  {en:"waiter",cn:"男服務生",ex:"The waiter took our order.",ex_cn:"服務生點了我們的餐。",category:"旅遊出差"},
  {en:"waitress",cn:"女服務生",ex:"The waitress recommended the special.",ex_cn:"女服務生推薦了特餐。",category:"旅遊出差"},
  {en:"chef",cn:"主廚",ex:"The chef is from Italy.",ex_cn:"主廚來自義大利。",category:"旅遊出差"},
  {en:"kitchen",cn:"廚房",ex:"The kitchen closes at 10 PM.",ex_cn:"廚房晚上 10 點關門。",category:"旅遊出差"},
  {en:"ingredient",cn:"食材",ex:"We use only fresh ingredients.",ex_cn:"我們只用新鮮食材。",category:"旅遊出差"},
  {en:"recipe",cn:"食譜",ex:"It's an old family recipe.",ex_cn:"這是傳家食譜。",category:"旅遊出差"},
  {en:"specialty",cn:"特色、特餐",ex:"Try the chef's specialty.",ex_cn:"試試主廚特餐。",category:"旅遊出差"},
  {en:"vegetarian",cn:"素食的",ex:"Do you have vegetarian options?",ex_cn:"你們有素食選擇嗎?",category:"旅遊出差"},
  {en:"organic",cn:"有機的",ex:"We serve only organic produce.",ex_cn:"我們只供應有機農產品。",category:"旅遊出差"},
  {en:"hospitality",cn:"服務業、款待",ex:"She works in the hospitality industry.",ex_cn:"她在服務業工作。",category:"旅遊出差"},
  {en:"hotel",cn:"飯店",ex:"I booked a hotel for three nights.",ex_cn:"我訂了三晚飯店。",category:"旅遊出差"},
  {en:"resort",cn:"度假村",ex:"We stayed at a beach resort.",ex_cn:"我們住在海濱度假村。",category:"旅遊出差"},
  {en:"guest",cn:"客人",ex:"Hotel guests enjoy free breakfast.",ex_cn:"飯店住客享免費早餐。",category:"旅遊出差"},
  {en:"party",cn:"一群人",ex:"We have a party of four.",ex_cn:"我們是四人用餐。",category:"旅遊出差"},
  {en:"seating",cn:"座位安排",ex:"Outdoor seating is available.",ex_cn:"有戶外座位。",category:"旅遊出差"},
  {en:"buffet",cn:"自助餐",ex:"We had an all-you-can-eat buffet.",ex_cn:"我們吃了吃到飽自助餐。",category:"旅遊出差"},
  {en:"set menu",cn:"套餐",ex:"The lunch set menu is $15.",ex_cn:"午間套餐 15 美元。",category:"旅遊出差"},
  {en:"side dish",cn:"配菜",ex:"Choose a side dish with your meal.",ex_cn:"請選擇您的配菜。",category:"旅遊出差"},
  {en:"special",cn:"特餐",ex:"What's today's special?",ex_cn:"今日特餐是什麼?",category:"旅遊出差"},
  {en:"vegan",cn:"全素的",ex:"We have vegan options.",ex_cn:"我們有全素選擇。",category:"旅遊出差"},
  {en:"substitute",cn:"替換",ex:"Can I substitute fries for salad?",ex_cn:"我可以用沙拉換薯條嗎?",category:"旅遊出差"},
  {en:"dietary",cn:"飲食的",ex:"Please tell us about dietary restrictions.",ex_cn:"請告訴我們飲食限制。",category:"旅遊出差"},
  {en:"tip",cn:"小費",ex:"It's customary to leave a tip.",ex_cn:"通常會留小費。",category:"旅遊出差"},
  {en:"gratuity",cn:"服務費",ex:"An 18% gratuity is added automatically.",ex_cn:"自動加收 18% 服務費。",category:"旅遊出差"},
  {en:"manufacture",cn:"製造",ex:"We manufacture electronic components.",ex_cn:"我們製造電子零件。",category:"製造科技"},
  {en:"production",cn:"生產",ex:"Production has increased by 30%.",ex_cn:"生產量提升了 30%。",category:"製造科技"},
  {en:"assembly",cn:"組裝",ex:"The assembly line is fully automated.",ex_cn:"組裝線全自動化。",category:"製造科技"},
  {en:"plant",cn:"工廠",ex:"The plant operates 24 hours.",ex_cn:"工廠 24 小時運作。",category:"製造科技"},
  {en:"factory",cn:"工廠",ex:"The factory is closed for renovation.",ex_cn:"工廠因翻修關閉。",category:"製造科技"},
  {en:"equipment",cn:"設備",ex:"We invested in new equipment.",ex_cn:"我們投資了新設備。",category:"製造科技"},
  {en:"machinery",cn:"機器設備",ex:"Heavy machinery requires regular maintenance.",ex_cn:"重型機械需要定期維護。",category:"製造科技"},
  {en:"device",cn:"裝置",ex:"This device measures temperature.",ex_cn:"這個裝置測量溫度。",category:"製造科技"},
  {en:"appliance",cn:"家電",ex:"Kitchen appliances are on sale.",ex_cn:"廚房家電特價中。",category:"製造科技"},
  {en:"component",cn:"零組件",ex:"We need more electronic components.",ex_cn:"我們需要更多電子零件。",category:"製造科技"},
  {en:"part",cn:"零件",ex:"The spare part will arrive tomorrow.",ex_cn:"備用零件明天會到。",category:"製造科技"},
  {en:"raw material",cn:"原料",ex:"Raw material costs have risen.",ex_cn:"原料成本上升了。",category:"製造科技"},
  {en:"quality control",cn:"品管",ex:"Quality control is essential.",ex_cn:"品管至關重要。",category:"製造科技"},
  {en:"defect",cn:"瑕疵",ex:"We found a manufacturing defect.",ex_cn:"我們發現製造瑕疵。",category:"製造科技"},
  {en:"malfunction",cn:"故障",ex:"The equipment had a malfunction.",ex_cn:"設備故障了。",category:"製造科技"},
  {en:"maintenance",cn:"維護",ex:"Regular maintenance is required.",ex_cn:"需要定期維護。",category:"製造科技"},
  {en:"inspection",cn:"檢查",ex:"The annual inspection is next month.",ex_cn:"年度檢查在下個月。",category:"製造科技"},
  {en:"technology",cn:"科技",ex:"We invest in cutting-edge technology.",ex_cn:"我們投資尖端科技。",category:"製造科技"},
  {en:"technical",cn:"技術的",ex:"Contact technical support for help.",ex_cn:"請聯絡技術支援。",category:"製造科技"},
  {en:"software",cn:"軟體",ex:"Update your software regularly.",ex_cn:"請定期更新軟體。",category:"製造科技"},
  {en:"hardware",cn:"硬體",ex:"The hardware needs upgrading.",ex_cn:"硬體需要升級。",category:"製造科技"},
  {en:"application",cn:"應用程式",ex:"Download our mobile application.",ex_cn:"請下載我們的手機應用。",category:"製造科技"},
  {en:"program",cn:"程式、節目",ex:"She wrote a complex program.",ex_cn:"她寫了複雜的程式。",category:"製造科技"},
  {en:"system",cn:"系統",ex:"The system is down for maintenance.",ex_cn:"系統正在維護。",category:"製造科技"},
  {en:"network",cn:"網路",ex:"Our network is highly secure.",ex_cn:"我們的網路非常安全。",category:"製造科技"},
  {en:"database",cn:"資料庫",ex:"Update the customer database.",ex_cn:"請更新顧客資料庫。",category:"製造科技"},
  {en:"data",cn:"資料",ex:"Data analysis is part of our work.",ex_cn:"資料分析是我們工作的一部分。",category:"製造科技"},
  {en:"file",cn:"檔案",ex:"Please attach the file to your email.",ex_cn:"請將檔案附加在郵件中。",category:"製造科技"},
  {en:"backup",cn:"備份",ex:"Always backup your data.",ex_cn:"請務必備份資料。",category:"製造科技"},
  {en:"download",cn:"下載",ex:"Download the user manual online.",ex_cn:"請線上下載使用手冊。",category:"製造科技"},
  {en:"upload",cn:"上傳",ex:"Upload the file to the cloud.",ex_cn:"請將檔案上傳至雲端。",category:"製造科技"},
  {en:"access",cn:"存取",ex:"Only managers have access to this folder.",ex_cn:"只有主管能存取這個資料夾。",category:"製造科技"},
  {en:"password",cn:"密碼",ex:"Change your password regularly.",ex_cn:"請定期更換密碼。",category:"製造科技"},
  {en:"encryption",cn:"加密",ex:"Data encryption protects your privacy.",ex_cn:"資料加密保護你的隱私。",category:"製造科技"},
  {en:"security",cn:"安全",ex:"Cyber security is a priority.",ex_cn:"網路安全是首要任務。",category:"製造科技"},
  {en:"breach",cn:"侵入、洩漏",ex:"We had a data breach last year.",ex_cn:"我們去年有資料外洩。",category:"製造科技"},
  {en:"technician",cn:"技術人員",ex:"An IT technician will fix it.",ex_cn:"IT 技術員會修復。",category:"製造科技"},
  {en:"specialist",cn:"專家",ex:"She's a marketing specialist.",ex_cn:"她是行銷專家。",category:"製造科技"},
  {en:"infrastructure",cn:"基礎設施",ex:"We're upgrading our IT infrastructure.",ex_cn:"我們正升級 IT 基礎設施。",category:"製造科技"},
  {en:"framework",cn:"框架",ex:"We follow a regulatory framework.",ex_cn:"我們遵循法規框架。",category:"製造科技"},
  {en:"scheme",cn:"方案、計畫",ex:"The pension scheme covers all employees.",ex_cn:"退休金方案涵蓋所有員工。",category:"製造科技"},
  {en:"protocol",cn:"協定、規範",ex:"Follow standard protocol.",ex_cn:"請遵守標準規範。",category:"製造科技"},
  {en:"blueprint",cn:"藍圖",ex:"We finalized the company blueprint.",ex_cn:"我們敲定了公司藍圖。",category:"製造科技"},
  {en:"prototype",cn:"原型",ex:"We're testing a new prototype.",ex_cn:"我們在測試新原型。",category:"製造科技"},
  {en:"specification",cn:"規格",ex:"Check the product specification.",ex_cn:"請查看產品規格。",category:"製造科技"},
  {en:"dimension",cn:"尺寸、面向",ex:"What are the product dimensions?",ex_cn:"產品尺寸是多少?",category:"製造科技"},
  {en:"capacity",cn:"容量、能力",ex:"We're at full production capacity.",ex_cn:"我們已達生產滿載。",category:"製造科技"},
  {en:"volume",cn:"數量、音量",ex:"Sales volume reached a record.",ex_cn:"銷售量達到新高。",category:"製造科技"},
  {en:"scope",cn:"範圍",ex:"The scope of work is clearly defined.",ex_cn:"工作範圍已清楚定義。",category:"製造科技"},
  {en:"scale",cn:"規模",ex:"We're operating on a large scale.",ex_cn:"我們大規模營運。",category:"製造科技"},
  {en:"threshold",cn:"門檻",ex:"The income threshold has been raised.",ex_cn:"收入門檻提高了。",category:"製造科技"},
  {en:"ceiling",cn:"上限",ex:"There's a spending ceiling.",ex_cn:"有支出上限。",category:"製造科技"},
  {en:"limit",cn:"限制",ex:"Stay within the credit limit.",ex_cn:"請維持在信用額度內。",category:"製造科技"},
  {en:"cap",cn:"上限",ex:"There's a salary cap for new hires.",ex_cn:"新進員工有薪資上限。",category:"製造科技"},
  {en:"quota",cn:"配額",ex:"We exceeded our sales quota.",ex_cn:"我們超過了銷售配額。",category:"製造科技"},
  {en:"portion",cn:"部分",ex:"A large portion of our budget goes to R&D.",ex_cn:"預算很大一部分用於研發。",category:"製造科技"},
  {en:"majority",cn:"大多數",ex:"The majority of staff approved.",ex_cn:"大多數員工同意。",category:"製造科技"},
  {en:"minority",cn:"少數",ex:"A minority of customers complained.",ex_cn:"少數顧客投訴。",category:"製造科技"},
  {en:"automation",cn:"自動化",ex:"Automation reduces labor costs.",ex_cn:"自動化降低人力成本。",category:"製造科技"},
  {en:"robotics",cn:"機器人技術",ex:"Robotics is transforming manufacturing.",ex_cn:"機器人技術正改變製造業。",category:"製造科技"},
  {en:"innovation",cn:"創新",ex:"Innovation drives growth.",ex_cn:"創新驅動成長。",category:"製造科技"},
  {en:"invention",cn:"發明",ex:"His invention changed the industry.",ex_cn:"他的發明改變了產業。",category:"製造科技"},
  {en:"patent",cn:"專利",ex:"We filed for a patent last week.",ex_cn:"我們上週申請了專利。",category:"製造科技"},
  {en:"research",cn:"研究",ex:"We invest heavily in research.",ex_cn:"我們大量投資研究。",category:"製造科技"},
  {en:"development",cn:"發展、開發",ex:"Product development takes time.",ex_cn:"產品開發需要時間。",category:"製造科技"},
  {en:"testing",cn:"測試",ex:"Testing is the final phase.",ex_cn:"測試是最後階段。",category:"製造科技"},
  {en:"release",cn:"發布、釋出",ex:"The new version was released today.",ex_cn:"新版本今天發布了。",category:"製造科技"},
  {en:"version",cn:"版本",ex:"This is the latest version.",ex_cn:"這是最新版本。",category:"製造科技"},
  {en:"feature",cn:"特色、功能",ex:"This phone has new features.",ex_cn:"這支手機有新功能。",category:"製造科技"},
  {en:"function",cn:"功能",ex:"The function is easy to use.",ex_cn:"這個功能容易使用。",category:"製造科技"},
  {en:"setting",cn:"設定",ex:"Adjust the settings as needed.",ex_cn:"視需要調整設定。",category:"製造科技"},
  {en:"option",cn:"選項",ex:"Multiple payment options are available.",ex_cn:"提供多種付款選項。",category:"製造科技"},
  {en:"interface",cn:"介面",ex:"The user interface is intuitive.",ex_cn:"使用者介面很直覺。",category:"製造科技"},
  {en:"display",cn:"螢幕、展示",ex:"The display is high resolution.",ex_cn:"螢幕是高解析度。",category:"製造科技"},
  {en:"screen",cn:"螢幕",ex:"Touch the screen to start.",ex_cn:"點擊螢幕開始。",category:"製造科技"},
  {en:"monitor",cn:"螢幕、監測",ex:"Monitor the temperature regularly.",ex_cn:"請定期監測溫度。",category:"製造科技"},
  {en:"printer",cn:"印表機",ex:"The printer is out of ink.",ex_cn:"印表機沒墨水了。",category:"製造科技"},
  {en:"scanner",cn:"掃描器",ex:"Scan the document with the scanner.",ex_cn:"用掃描器掃描文件。",category:"製造科技"},
  {en:"router",cn:"路由器",ex:"Restart the router.",ex_cn:"請重啟路由器。",category:"製造科技"},
  {en:"cable",cn:"線、電纜",ex:"The cable is loose.",ex_cn:"線鬆了。",category:"製造科技"},
  {en:"wireless",cn:"無線的",ex:"We have a wireless connection.",ex_cn:"我們有無線連線。",category:"製造科技"},
  {en:"battery",cn:"電池",ex:"Charge the battery overnight.",ex_cn:"電池要充電過夜。",category:"製造科技"},
  {en:"charger",cn:"充電器",ex:"I forgot my phone charger.",ex_cn:"我忘了帶手機充電器。",category:"製造科技"},
  {en:"uninstall",cn:"解除安裝",ex:"Uninstall the old version first.",ex_cn:"先解除安裝舊版本。",category:"製造科技"},
  {en:"configure",cn:"配置",ex:"Configure the settings as needed.",ex_cn:"依需求配置設定。",category:"製造科技"},
  {en:"integrate",cn:"整合",ex:"We integrated the systems.",ex_cn:"我們整合了系統。",category:"製造科技"},
  {en:"compatible",cn:"相容的",ex:"Is this compatible with my device?",ex_cn:"這和我的裝置相容嗎?",category:"製造科技"},
  {en:"efficient",cn:"有效率的",ex:"The new system is highly efficient.",ex_cn:"新系統非常有效率。",category:"製造科技"},
  {en:"automatic",cn:"自動的",ex:"The doors open automatically.",ex_cn:"門會自動打開。",category:"製造科技"},
  {en:"manual",cn:"手動的、手冊",ex:"Read the user manual first.",ex_cn:"請先閱讀使用手冊。",category:"製造科技"},
  {en:"digital",cn:"數位的",ex:"We're going fully digital.",ex_cn:"我們將全面數位化。",category:"製造科技"},
  {en:"analog",cn:"類比的",ex:"Analog systems are being phased out.",ex_cn:"類比系統正逐步淘汰。",category:"製造科技"},
  {en:"electronic",cn:"電子的",ex:"Electronic signatures are accepted.",ex_cn:"接受電子簽章。",category:"製造科技"},
  {en:"technical support",cn:"技術支援",ex:"Call technical support for help.",ex_cn:"請致電技術支援。",category:"製造科技"},
  {en:"troubleshoot",cn:"故障排除",ex:"Let me troubleshoot the issue.",ex_cn:"讓我排除這個問題。",category:"製造科技"},
  {en:"finance",cn:"財務",ex:"She works in personal finance.",ex_cn:"她在個人財務領域工作。",category:"財務法律"},
  {en:"financial",cn:"財務的",ex:"The financial statement is ready.",ex_cn:"財務報表已備妥。",category:"財務法律"},
  {en:"accounting",cn:"會計",ex:"She's in the accounting department.",ex_cn:"她在會計部。",category:"財務法律"},
  {en:"accountant",cn:"會計師",ex:"Our accountant prepares the tax returns.",ex_cn:"我們的會計師準備報稅。",category:"財務法律"},
  {en:"audit",cn:"審計、稽核",ex:"The annual audit takes place in March.",ex_cn:"年度稽核在 3 月進行。",category:"財務法律"},
  {en:"auditor",cn:"稽核員",ex:"Internal auditors check our records.",ex_cn:"內部稽核員檢查我們的記錄。",category:"財務法律"},
  {en:"balance sheet",cn:"資產負債表",ex:"Review the balance sheet quarterly.",ex_cn:"每季審閱資產負債表。",category:"財務法律"},
  {en:"income statement",cn:"損益表",ex:"The monthly income statement is ready.",ex_cn:"月損益表備妥了。",category:"財務法律"},
  {en:"cash flow",cn:"現金流",ex:"Cash flow has improved.",ex_cn:"現金流改善了。",category:"財務法律"},
  {en:"expenditure",cn:"支出",ex:"Capital expenditure is up this year.",ex_cn:"今年資本支出增加。",category:"財務法律"},
  {en:"equity",cn:"股本、權益",ex:"Shareholders' equity has grown.",ex_cn:"股東權益成長了。",category:"財務法律"},
  {en:"dividend",cn:"股利",ex:"The company pays quarterly dividends.",ex_cn:"公司每季發放股利。",category:"財務法律"},
  {en:"share",cn:"股份",ex:"The share price has risen.",ex_cn:"股價上漲了。",category:"財務法律"},
  {en:"shareholder",cn:"股東",ex:"Shareholders meet every quarter.",ex_cn:"股東每季開會。",category:"財務法律"},
  {en:"investor",cn:"投資人",ex:"We're looking for new investors.",ex_cn:"我們正在尋找新投資人。",category:"財務法律"},
  {en:"portfolio",cn:"投資組合",ex:"Diversify your investment portfolio.",ex_cn:"請分散投資組合。",category:"財務法律"},
  {en:"loan",cn:"貸款",ex:"She applied for a small business loan.",ex_cn:"她申請了小型企業貸款。",category:"財務法律"},
  {en:"mortgage",cn:"房貸",ex:"Mortgage rates are at a historic low.",ex_cn:"房貸利率處於歷史低點。",category:"財務法律"},
  {en:"interest rate",cn:"利率",ex:"Interest rates are rising.",ex_cn:"利率正在上升。",category:"財務法律"},
  {en:"inflation",cn:"通貨膨脹",ex:"Inflation affects purchasing power.",ex_cn:"通膨影響購買力。",category:"財務法律"},
  {en:"recession",cn:"經濟衰退",ex:"We're heading into a recession.",ex_cn:"我們正進入經濟衰退。",category:"財務法律"},
  {en:"forecast",cn:"預測",ex:"The sales forecast looks promising.",ex_cn:"銷售預測看來不錯。",category:"財務法律"},
  {en:"estimate",cn:"估計",ex:"Can you give me an estimate?",ex_cn:"你可以給我一個估價嗎?",category:"財務法律"},
  {en:"quotation",cn:"報價",ex:"Please send a quotation by Friday.",ex_cn:"請在週五前寄報價單。",category:"財務法律"},
  {en:"bid",cn:"投標、出價",ex:"We submitted a competitive bid.",ex_cn:"我們提交了具競爭力的標案。",category:"財務法律"},
  {en:"tender",cn:"招標",ex:"The tender process is open.",ex_cn:"招標程序已開放。",category:"財務法律"},
  {en:"rival",cn:"競爭對手",ex:"They're our main rival in the market.",ex_cn:"他們是我們市場上的主要對手。",category:"財務法律"},
  {en:"competitor",cn:"競爭者",ex:"We must outperform our competitors.",ex_cn:"我們必須勝過競爭對手。",category:"財務法律"},
  {en:"competition",cn:"競爭",ex:"The competition is fierce.",ex_cn:"競爭激烈。",category:"財務法律"},
  {en:"monopoly",cn:"壟斷",ex:"They have a market monopoly.",ex_cn:"他們壟斷市場。",category:"財務法律"},
  {en:"market share",cn:"市佔率",ex:"Our market share has grown.",ex_cn:"我們的市佔率成長了。",category:"財務法律"},
  {en:"breakeven",cn:"損益平衡",ex:"We reached breakeven this quarter.",ex_cn:"我們這季達到損益平衡。",category:"財務法律"},
  {en:"overhead",cn:"間接費用",ex:"We need to reduce overhead.",ex_cn:"我們需要減少間接費用。",category:"財務法律"},
  {en:"downsizing",cn:"縮編",ex:"The company is downsizing.",ex_cn:"公司正在縮編。",category:"財務法律"},
  {en:"layoff",cn:"裁員",ex:"Mass layoffs were announced.",ex_cn:"宣布了大規模裁員。",category:"財務法律"},
  {en:"restructuring",cn:"重組",ex:"Corporate restructuring takes time.",ex_cn:"公司重組需要時間。",category:"財務法律"},
  {en:"turnaround",cn:"扭轉、好轉",ex:"We're seeing a business turnaround.",ex_cn:"我們的業務在好轉。",category:"財務法律"},
  {en:"breakthrough",cn:"突破",ex:"It's a major breakthrough.",ex_cn:"這是重大突破。",category:"財務法律"},
  {en:"milestone",cn:"里程碑",ex:"Reaching $1M is a milestone.",ex_cn:"達到 100 萬是個里程碑。",category:"財務法律"},
  {en:"benchmark",cn:"基準",ex:"We set the industry benchmark.",ex_cn:"我們建立了業界標竿。",category:"財務法律"},
  {en:"metric",cn:"指標",ex:"Track these key metrics weekly.",ex_cn:"每週追蹤這些關鍵指標。",category:"財務法律"},
  {en:"KPI",cn:"關鍵績效指標",ex:"What are your main KPIs?",ex_cn:"你的主要 KPI 是什麼?",category:"財務法律"},
  {en:"ROI",cn:"投資報酬率",ex:"Calculate the ROI for each project.",ex_cn:"計算每個專案的投資報酬率。",category:"財務法律"},
  {en:"legal",cn:"法律的",ex:"I need legal advice.",ex_cn:"我需要法律建議。",category:"財務法律"},
  {en:"law",cn:"法律",ex:"We must follow the law.",ex_cn:"我們必須遵守法律。",category:"財務法律"},
  {en:"attorney",cn:"律師(美式)",ex:"Our company attorney reviewed the contract.",ex_cn:"公司律師審查了合約。",category:"財務法律"},
  {en:"lawyer",cn:"律師",ex:"She's a corporate lawyer.",ex_cn:"她是公司律師。",category:"財務法律"},
  {en:"counsel",cn:"法律顧問",ex:"Seek legal counsel before signing.",ex_cn:"簽署前請尋求法律顧問。",category:"財務法律"},
  {en:"clause",cn:"條款",ex:"Read every clause carefully.",ex_cn:"請仔細閱讀每一條款。",category:"財務法律"},
  {en:"term",cn:"條款、期間",ex:"Review the terms and conditions.",ex_cn:"請審閱條款細則。",category:"財務法律"},
  {en:"provision",cn:"條款、規定",ex:"There's a key provision in the contract.",ex_cn:"合約中有一條關鍵條款。",category:"財務法律"},
  {en:"violate",cn:"違反",ex:"Don't violate company policy.",ex_cn:"請勿違反公司政策。",category:"財務法律"},
  {en:"violation",cn:"違反、違規",ex:"It's a serious violation.",ex_cn:"這是嚴重違規。",category:"財務法律"},
  {en:"compliance",cn:"遵守、合規",ex:"Compliance is mandatory.",ex_cn:"合規是強制的。",category:"財務法律"},
  {en:"comply",cn:"遵守",ex:"Please comply with all regulations.",ex_cn:"請遵守所有規定。",category:"財務法律"},
  {en:"enforce",cn:"執行(法律)",ex:"The law is strictly enforced.",ex_cn:"法律被嚴格執行。",category:"財務法律"},
  {en:"liable",cn:"有責任的",ex:"The company is legally liable.",ex_cn:"公司有法律責任。",category:"財務法律"},
  {en:"obligation",cn:"義務",ex:"We have a legal obligation.",ex_cn:"我們有法律義務。",category:"財務法律"},
  {en:"settlement",cn:"和解、結算",ex:"We reached an out-of-court settlement.",ex_cn:"我們達成庭外和解。",category:"財務法律"},
  {en:"dispute",cn:"爭議",ex:"We resolved the dispute amicably.",ex_cn:"我們和睦地解決了爭議。",category:"財務法律"},
  {en:"lawsuit",cn:"訴訟",ex:"They filed a lawsuit against us.",ex_cn:"他們對我們提起訴訟。",category:"財務法律"},
  {en:"court",cn:"法院",ex:"The case goes to court next month.",ex_cn:"案件下個月開庭。",category:"財務法律"},
  {en:"judge",cn:"法官",ex:"The judge made a ruling.",ex_cn:"法官做出了裁決。",category:"財務法律"},
  {en:"verdict",cn:"判決",ex:"The verdict was announced.",ex_cn:"判決宣布了。",category:"財務法律"},
  {en:"copyright",cn:"版權",ex:"Copyright infringement is illegal.",ex_cn:"侵犯版權是違法的。",category:"財務法律"},
  {en:"trademark",cn:"商標",ex:"Our trademark is registered.",ex_cn:"我們的商標已註冊。",category:"財務法律"},
  {en:"license",cn:"授權、執照",ex:"You need a business license.",ex_cn:"你需要營業執照。",category:"財務法律"},
  {en:"franchise",cn:"加盟",ex:"We offer franchise opportunities.",ex_cn:"我們提供加盟機會。",category:"財務法律"},
  {en:"authority",cn:"權威、機構",ex:"Contact the local authority.",ex_cn:"請聯絡地方機關。",category:"財務法律"},
  {en:"authorize",cn:"授權",ex:"Authorize the payment first.",ex_cn:"請先授權付款。",category:"財務法律"},
  {en:"authorization",cn:"授權",ex:"Obtain authorization before proceeding.",ex_cn:"進行前請先取得授權。",category:"財務法律"},
  {en:"approval",cn:"批准",ex:"Final approval came today.",ex_cn:"今天最終批准了。",category:"財務法律"},
  {en:"endorsement",cn:"支持、背書",ex:"Celebrity endorsement boosts sales.",ex_cn:"名人代言提升銷售。",category:"財務法律"},
  {en:"endorse",cn:"支持、背書",ex:"She endorsed the candidate.",ex_cn:"她支持那位候選人。",category:"財務法律"},
  {en:"appraise",cn:"評估",ex:"Appraise the property value.",ex_cn:"評估房產價值。",category:"財務法律"},
  {en:"appraisal",cn:"評估、考核",ex:"Annual appraisal is in December.",ex_cn:"年度考核在 12 月。",category:"財務法律"},
  {en:"scrutinize",cn:"細查",ex:"Scrutinize the report carefully.",ex_cn:"請仔細審查報告。",category:"財務法律"},
  {en:"oversight",cn:"疏忽、監督",ex:"Regulatory oversight is important.",ex_cn:"監管監督很重要。",category:"財務法律"},
  {en:"transparency",cn:"透明度",ex:"Financial transparency is essential.",ex_cn:"財務透明至關重要。",category:"財務法律"},
  {en:"disclosure",cn:"披露",ex:"Full disclosure is required.",ex_cn:"需要完整披露。",category:"財務法律"},
  {en:"confidential",cn:"機密的",ex:"This information is confidential.",ex_cn:"這項資訊是機密。",category:"財務法律"},
  {en:"proprietary",cn:"專有的",ex:"It's proprietary technology.",ex_cn:"這是專有技術。",category:"財務法律"},
  {en:"intellectual property",cn:"智慧財產權",ex:"Protect your intellectual property.",ex_cn:"保護你的智慧財產權。",category:"財務法律"},
  {en:"deposit",cn:"存款、訂金",ex:"Make a deposit at the bank.",ex_cn:"在銀行存款。",category:"財務法律"},
  {en:"withdrawal",cn:"提款",ex:"There's a daily withdrawal limit.",ex_cn:"有每日提款限額。",category:"財務法律"},
  {en:"transfer",cn:"轉帳",ex:"Wire transfer takes 2-3 days.",ex_cn:"電匯需要 2-3 天。",category:"財務法律"},
  {en:"statement",cn:"對帳單",ex:"I received my bank statement.",ex_cn:"我收到了銀行對帳單。",category:"財務法律"},
  {en:"teller",cn:"出納員",ex:"The bank teller was helpful.",ex_cn:"銀行櫃員很幫忙。",category:"財務法律"},
  {en:"ATM",cn:"提款機",ex:"The ATM is out of service.",ex_cn:"提款機停止服務。",category:"財務法律"},
  {en:"checkbook",cn:"支票簿",ex:"Order a new checkbook.",ex_cn:"訂購新支票簿。",category:"財務法律"},
  {en:"check",cn:"支票",ex:"Pay by check or credit card.",ex_cn:"用支票或信用卡付款。",category:"財務法律"},
  {en:"currency",cn:"貨幣",ex:"Exchange foreign currency here.",ex_cn:"在這裡兌換外幣。",category:"財務法律"},
  {en:"exchange rate",cn:"匯率",ex:"Check the current exchange rate.",ex_cn:"請查看目前匯率。",category:"財務法律"},
  {en:"interest",cn:"利息",ex:"Earn interest on your savings.",ex_cn:"從存款賺取利息。",category:"財務法律"},
  {en:"postage",cn:"郵資",ex:"Postage costs $5.",ex_cn:"郵資 5 美元。",category:"財務法律"},
  {en:"envelope",cn:"信封",ex:"Seal the envelope before sending.",ex_cn:"寄之前請封好信封。",category:"財務法律"},
  {en:"parcel",cn:"包裹",ex:"Send the parcel by courier.",ex_cn:"請用快遞寄包裹。",category:"財務法律"},
  {en:"courier",cn:"快遞",ex:"Courier service is faster.",ex_cn:"快遞服務比較快。",category:"財務法律"},
  {en:"recipient",cn:"收件人",ex:"Verify the recipient's address.",ex_cn:"請核對收件人地址。",category:"財務法律"},
  {en:"health",cn:"健康",ex:"Health insurance is included.",ex_cn:"包含健康保險。",category:"健康醫療"},
  {en:"medical",cn:"醫療的",ex:"Schedule a medical examination.",ex_cn:"安排健康檢查。",category:"健康醫療"},
  {en:"clinic",cn:"診所",ex:"Visit the clinic for a checkup.",ex_cn:"去診所做健檢。",category:"健康醫療"},
  {en:"hospital",cn:"醫院",ex:"She works at a general hospital.",ex_cn:"她在綜合醫院工作。",category:"健康醫療"},
  {en:"physician",cn:"醫師",ex:"Consult your physician first.",ex_cn:"請先諮詢醫師。",category:"健康醫療"},
  {en:"pharmacy",cn:"藥局",ex:"Pick up the prescription at the pharmacy.",ex_cn:"去藥局領處方藥。",category:"健康醫療"},
  {en:"prescription",cn:"處方",ex:"Fill the prescription today.",ex_cn:"今天去領處方藥。",category:"健康醫療"},
  {en:"symptom",cn:"症狀",ex:"Describe your symptoms.",ex_cn:"請描述你的症狀。",category:"健康醫療"},
  {en:"patient",cn:"病人",ex:"Patient care is our priority.",ex_cn:"病人照護是首要任務。",category:"健康醫療"},
  {en:"treatment",cn:"治療",ex:"Medical treatment is expensive.",ex_cn:"醫療費用昂貴。",category:"健康醫療"},
  {en:"appointment",cn:"預約",ex:"I have a doctor's appointment.",ex_cn:"我有看診預約。",category:"健康醫療"},
  {en:"checkup",cn:"體檢",ex:"Schedule an annual checkup.",ex_cn:"安排年度體檢。",category:"健康醫療"},
  {en:"surgeon",cn:"外科醫師",ex:"She's a heart surgeon.",ex_cn:"她是心臟外科醫師。",category:"健康醫療"},
  {en:"nurse",cn:"護理師",ex:"The nurse will see you now.",ex_cn:"護理師現在會幫你看。",category:"健康醫療"},
  {en:"emergency",cn:"急診",ex:"Go to the emergency room immediately.",ex_cn:"立刻去急診室。",category:"健康醫療"},
  {en:"ambulance",cn:"救護車",ex:"Call an ambulance!",ex_cn:"叫救護車!",category:"健康醫療"},
  {en:"injury",cn:"受傷",ex:"He suffered a minor injury.",ex_cn:"他受了輕傷。",category:"健康醫療"},
  {en:"recover",cn:"康復",ex:"She recovered fully from surgery.",ex_cn:"她從手術中完全康復。",category:"健康醫療"},
  {en:"recovery",cn:"康復",ex:"Wishing you a speedy recovery.",ex_cn:"祝你早日康復。",category:"健康醫療"},
  {en:"medication",cn:"藥物",ex:"Take medication as prescribed.",ex_cn:"請按處方服藥。",category:"健康醫療"},
  {en:"dosage",cn:"劑量",ex:"Don't exceed the recommended dosage.",ex_cn:"勿超過建議劑量。",category:"健康醫療"},
  {en:"side effect",cn:"副作用",ex:"Watch for any side effects.",ex_cn:"注意是否有副作用。",category:"健康醫療"},
  {en:"allergy",cn:"過敏",ex:"Do you have any food allergies?",ex_cn:"你有食物過敏嗎?",category:"健康醫療"},
  {en:"vaccinate",cn:"接種疫苗",ex:"Vaccinate your children.",ex_cn:"為孩子接種疫苗。",category:"健康醫療"},
  {en:"vaccination",cn:"疫苗接種",ex:"Annual flu vaccination is recommended.",ex_cn:"建議每年接種流感疫苗。",category:"健康醫療"},
  {en:"gym",cn:"健身房",ex:"I joined a gym this year.",ex_cn:"我今年加入了健身房。",category:"健康醫療"},
  {en:"fitness",cn:"健身",ex:"Fitness is important for health.",ex_cn:"健身對健康很重要。",category:"健康醫療"},
  {en:"workout",cn:"鍛鍊",ex:"I do a workout every morning.",ex_cn:"我每天早上鍛鍊。",category:"健康醫療"},
  {en:"exercise",cn:"運動",ex:"Regular exercise is essential.",ex_cn:"規律運動很重要。",category:"健康醫療"},
  {en:"trainer",cn:"教練",ex:"I work with a personal trainer.",ex_cn:"我有個人教練。",category:"健康醫療"},
  {en:"membership",cn:"會員資格",ex:"Gym membership is $50 per month.",ex_cn:"健身房會籍每月 50 美元。",category:"健康醫療"},
  {en:"treadmill",cn:"跑步機",ex:"Use the treadmill for cardio.",ex_cn:"用跑步機做有氧運動。",category:"健康醫療"},
  {en:"environment",cn:"環境",ex:"We protect the environment.",ex_cn:"我們保護環境。",category:"健康醫療"},
  {en:"environmental",cn:"環境的",ex:"Environmental impact is significant.",ex_cn:"環境影響重大。",category:"健康醫療"},
  {en:"pollution",cn:"汙染",ex:"Air pollution is a major concern.",ex_cn:"空氣汙染是主要問題。",category:"健康醫療"},
  {en:"emission",cn:"排放",ex:"Reduce carbon emissions.",ex_cn:"減少碳排放。",category:"健康醫療"},
  {en:"recycle",cn:"回收",ex:"Please recycle plastic bottles.",ex_cn:"請回收塑膠瓶。",category:"健康醫療"},
  {en:"recycling",cn:"回收(活動)",ex:"We have a recycling program.",ex_cn:"我們有回收計畫。",category:"健康醫療"},
  {en:"renewable",cn:"可再生的",ex:"Renewable energy is the future.",ex_cn:"再生能源是未來趨勢。",category:"健康醫療"},
  {en:"sustainable",cn:"永續的",ex:"We focus on sustainable development.",ex_cn:"我們專注永續發展。",category:"健康醫療"},
  {en:"conservation",cn:"保育、節約",ex:"Energy conservation saves money.",ex_cn:"節能省錢。",category:"健康醫療"},
  {en:"preserve",cn:"保存、保護",ex:"Preserve natural resources.",ex_cn:"保護自然資源。",category:"健康醫療"},
  {en:"ecosystem",cn:"生態系",ex:"Protect the marine ecosystem.",ex_cn:"保護海洋生態系。",category:"健康醫療"},
  {en:"wildlife",cn:"野生動物",ex:"Wildlife protection is important.",ex_cn:"野生動物保護很重要。",category:"健康醫療"},
  {en:"habitat",cn:"棲地",ex:"Animals need natural habitats.",ex_cn:"動物需要自然棲地。",category:"健康醫療"},
  {en:"species",cn:"物種",ex:"Many species are endangered.",ex_cn:"許多物種瀕臨絕種。",category:"健康醫療"},
  {en:"climate",cn:"氣候",ex:"Climate change affects everyone.",ex_cn:"氣候變遷影響所有人。",category:"健康醫療"},
  {en:"construction",cn:"建設",ex:"Construction starts next month.",ex_cn:"下個月開始施工。",category:"健康醫療"},
  {en:"construct",cn:"建造",ex:"We constructed a new office.",ex_cn:"我們建造了新辦公室。",category:"健康醫療"},
  {en:"renovation",cn:"翻新",ex:"Home renovation takes time.",ex_cn:"家居翻新需要時間。",category:"健康醫療"},
  {en:"renovate",cn:"翻新",ex:"We renovated the office last year.",ex_cn:"我們去年翻新了辦公室。",category:"健康醫療"},
  {en:"remodel",cn:"改建",ex:"We're remodeling the kitchen.",ex_cn:"我們在改建廚房。",category:"健康醫療"},
  {en:"architect",cn:"建築師",ex:"She's a famous architect.",ex_cn:"她是著名的建築師。",category:"健康醫療"},
  {en:"architecture",cn:"建築學",ex:"Modern architecture is fascinating.",ex_cn:"現代建築很迷人。",category:"健康醫療"},
  {en:"real estate",cn:"房地產",ex:"Real estate prices are rising.",ex_cn:"房地產價格上漲。",category:"健康醫療"},
  {en:"property",cn:"房產",ex:"She owns several properties.",ex_cn:"她擁有幾處房產。",category:"健康醫療"},
  {en:"residential",cn:"住宅的",ex:"It's a residential area.",ex_cn:"這是住宅區。",category:"健康醫療"},
  {en:"commercial",cn:"商用的",ex:"Commercial property is in demand.",ex_cn:"商用房產需求很高。",category:"健康醫療"},
  {en:"rent",cn:"租金、租",ex:"Rent is due on the 1st.",ex_cn:"1 號要付房租。",category:"健康醫療"},
  {en:"lease",cn:"租約",ex:"Sign a one-year lease.",ex_cn:"簽一年的租約。",category:"健康醫療"},
  {en:"tenant",cn:"房客",ex:"We have long-term tenants.",ex_cn:"我們有長期房客。",category:"健康醫療"},
  {en:"landlord",cn:"房東",ex:"Contact the landlord for repairs.",ex_cn:"聯絡房東處理維修。",category:"健康醫療"},
  {en:"down payment",cn:"頭期款",ex:"We need 20% down payment.",ex_cn:"需要 20% 頭期款。",category:"健康醫療"},
  {en:"furnished",cn:"附家具的",ex:"The apartment is fully furnished.",ex_cn:"公寓附全套家具。",category:"健康醫療"},
  {en:"realtor",cn:"房仲",ex:"Our realtor found us a great house.",ex_cn:"我們的房仲找到很棒的房子。",category:"健康醫療"},
  {en:"listing",cn:"房屋資訊",ex:"New listings come out daily.",ex_cn:"每天有新房源上架。",category:"健康醫療"},
  {en:"safety",cn:"安全",ex:"Safety is our top priority.",ex_cn:"安全是我們首要任務。",category:"健康醫療"},
  {en:"hazard",cn:"危險、危害",ex:"Identify potential hazards.",ex_cn:"識別潛在危險。",category:"健康醫療"},
  {en:"risk",cn:"風險",ex:"Calculate the risks involved.",ex_cn:"計算其中的風險。",category:"健康醫療"},
  {en:"warning",cn:"警告",ex:"Heed all warning signs.",ex_cn:"注意所有警示標誌。",category:"健康醫療"},
  {en:"caution",cn:"警告、謹慎",ex:"Proceed with caution.",ex_cn:"請謹慎進行。",category:"健康醫療"},
  {en:"emergency exit",cn:"緊急出口",ex:"Locate the emergency exits.",ex_cn:"找出緊急出口。",category:"健康醫療"},
  {en:"evacuation",cn:"疏散",ex:"Follow the evacuation plan.",ex_cn:"遵守疏散計畫。",category:"健康醫療"},
  {en:"first aid",cn:"急救",ex:"First aid kits are available.",ex_cn:"備有急救箱。",category:"健康醫療"},
  {en:"safety inspection",cn:"安全檢查",ex:"Annual safety inspection is required.",ex_cn:"需要年度安全檢查。",category:"健康醫療"},
  {en:"protective gear",cn:"防護裝備",ex:"Wear protective gear at all times.",ex_cn:"請隨時穿戴防護裝備。",category:"健康醫療"},
  {en:"workplace",cn:"工作場所",ex:"We promote a safe workplace.",ex_cn:"我們推廣安全的工作場所。",category:"健康醫療"},
  {en:"ergonomic",cn:"人體工學的",ex:"Use ergonomic furniture.",ex_cn:"請使用人體工學家具。",category:"健康醫療"},
  {en:"posture",cn:"姿勢",ex:"Maintain good posture at your desk.",ex_cn:"在桌前保持良好姿勢。",category:"健康醫療"},
  {en:"stress",cn:"壓力",ex:"Manage workplace stress.",ex_cn:"管理工作壓力。",category:"健康醫療"},
  {en:"burnout",cn:"職業倦怠",ex:"Avoid burnout by taking breaks.",ex_cn:"請休息以避免倦怠。",category:"健康醫療"},
  {en:"wellness",cn:"健康",ex:"Our wellness program is comprehensive.",ex_cn:"我們的健康計畫很全面。",category:"健康醫療"},
  {en:"hygiene",cn:"衛生",ex:"Workplace hygiene is essential.",ex_cn:"工作場所衛生很重要。",category:"健康醫療"},
  {en:"sanitize",cn:"消毒",ex:"Sanitize your hands frequently.",ex_cn:"請經常消毒雙手。",category:"健康醫療"},
  {en:"ventilation",cn:"通風",ex:"Good ventilation is important.",ex_cn:"良好通風很重要。",category:"健康醫療"},
  {en:"temperature",cn:"溫度",ex:"Set the temperature to 22°C.",ex_cn:"設定溫度為攝氏 22 度。",category:"健康醫療"},
  {en:"humidity",cn:"濕度",ex:"Control the humidity level.",ex_cn:"控制濕度。",category:"健康醫療"},
  {en:"noise",cn:"噪音",ex:"Reduce noise pollution.",ex_cn:"減少噪音汙染。",category:"健康醫療"},
  {en:"lighting",cn:"照明",ex:"Adjust the lighting in the office.",ex_cn:"調整辦公室照明。",category:"健康醫療"},
  {en:"ergonomics",cn:"人體工學",ex:"Ergonomics improves productivity.",ex_cn:"人體工學提升生產力。",category:"健康醫療"},
  {en:"ailment",cn:"小病",ex:"She has a minor ailment.",ex_cn:"她有點小病。",category:"健康醫療"},
  {en:"diagnose",cn:"診斷",ex:"The doctor diagnosed the problem.",ex_cn:"醫師診斷出問題。",category:"健康醫療"},
  {en:"prevention",cn:"預防",ex:"Prevention is better than cure.",ex_cn:"預防勝於治療。",category:"健康醫療"},
  {en:"cure",cn:"治癒",ex:"There's no cure for this disease.",ex_cn:"這個病沒有解藥。",category:"健康醫療"},
  {en:"therapy",cn:"治療",ex:"Physical therapy helps recovery.",ex_cn:"物理治療幫助康復。",category:"健康醫療"},
  {en:"counseling",cn:"諮商",ex:"Counseling services are available.",ex_cn:"提供諮商服務。",category:"健康醫療"},
  {en:"dietitian",cn:"營養師",ex:"Consult a dietitian for advice.",ex_cn:"諮詢營養師建議。",category:"健康醫療"},
  {en:"supplement",cn:"補品、補充",ex:"Take vitamin supplements daily.",ex_cn:"每日服用維他命。",category:"健康醫療"},
  {en:"hospital bill",cn:"醫療帳單",ex:"The hospital bill was high.",ex_cn:"醫療帳單很高。",category:"健康醫療"},
  {en:"effective",cn:"有效的",ex:"Find an effective method.",ex_cn:"找到有效的方法。",category:"形容詞"},
  {en:"productive",cn:"有生產力的",ex:"It was a productive meeting.",ex_cn:"那是個有成效的會議。",category:"形容詞"},
  {en:"competitive",cn:"有競爭力的",ex:"Our prices are competitive.",ex_cn:"我們的價格有競爭力。",category:"形容詞"},
  {en:"comprehensive",cn:"全面的",ex:"We need a comprehensive review.",ex_cn:"我們需要全面審查。",category:"形容詞"},
  {en:"extensive",cn:"廣泛的",ex:"She has extensive experience.",ex_cn:"她有豐富的經驗。",category:"形容詞"},
  {en:"intensive",cn:"密集的",ex:"It's an intensive training program.",ex_cn:"這是密集培訓計畫。",category:"形容詞"},
  {en:"substantial",cn:"可觀的",ex:"The project requires substantial investment.",ex_cn:"這個專案需要可觀的投資。",category:"形容詞"},
  {en:"significant",cn:"重大的",ex:"There's been a significant improvement.",ex_cn:"有顯著的改善。",category:"形容詞"},
  {en:"considerable",cn:"相當大的",ex:"It takes considerable time.",ex_cn:"這需要相當多時間。",category:"形容詞"},
  {en:"essential",cn:"必要的",ex:"Communication skills are essential.",ex_cn:"溝通能力是必備的。",category:"形容詞"},
  {en:"crucial",cn:"關鍵的",ex:"Time management is crucial.",ex_cn:"時間管理至關重要。",category:"形容詞"},
  {en:"vital",cn:"至關重要的",ex:"This information is vital.",ex_cn:"這個資訊至關重要。",category:"形容詞"},
  {en:"critical",cn:"關鍵的、批評的",ex:"It's a critical issue.",ex_cn:"這是關鍵問題。",category:"形容詞"},
  {en:"urgent",cn:"緊急的",ex:"It's an urgent matter.",ex_cn:"這是緊急事件。",category:"形容詞"},
  {en:"immediate",cn:"立即的",ex:"We need an immediate response.",ex_cn:"我們需要立即回應。",category:"形容詞"},
  {en:"temporary",cn:"暫時的",ex:"It's a temporary solution.",ex_cn:"這是暫時解決方案。",category:"形容詞"},
  {en:"permanent",cn:"永久的",ex:"She got a permanent position.",ex_cn:"她獲得了正職。",category:"形容詞"},
  {en:"preliminary",cn:"初步的",ex:"These are preliminary results.",ex_cn:"這些是初步結果。",category:"形容詞"},
  {en:"subsequent",cn:"隨後的",ex:"We held subsequent meetings.",ex_cn:"我們舉行了後續會議。",category:"形容詞"},
  {en:"previous",cn:"先前的",ex:"Her previous job was in marketing.",ex_cn:"她之前在行銷工作。",category:"形容詞"},
  {en:"current",cn:"目前的",ex:"What's the current situation?",ex_cn:"目前情況如何?",category:"形容詞"},
  {en:"recent",cn:"最近的",ex:"Recent developments are exciting.",ex_cn:"最近的發展令人振奮。",category:"形容詞"},
  {en:"upcoming",cn:"即將到來的",ex:"We have an upcoming event.",ex_cn:"我們有即將舉辦的活動。",category:"形容詞"},
  {en:"ongoing",cn:"進行中的",ex:"It's an ongoing project.",ex_cn:"這是進行中的專案。",category:"形容詞"},
  {en:"appropriate",cn:"適當的",ex:"Choose the appropriate response.",ex_cn:"選擇適當的回應。",category:"形容詞"},
  {en:"relevant",cn:"相關的",ex:"Provide only relevant information.",ex_cn:"請只提供相關資訊。",category:"形容詞"},
  {en:"accurate",cn:"準確的",ex:"Please ensure all data is accurate.",ex_cn:"請確保所有資料準確。",category:"形容詞"},
  {en:"precise",cn:"精確的",ex:"I need precise measurements.",ex_cn:"我需要精確測量。",category:"形容詞"},
  {en:"reliable",cn:"可靠的",ex:"He is a reliable team member.",ex_cn:"他是可靠的團隊成員。",category:"形容詞"},
  {en:"dependable",cn:"可信賴的",ex:"She's a dependable employee.",ex_cn:"她是可信賴的員工。",category:"形容詞"},
  {en:"consistent",cn:"一致的",ex:"We need consistent quality.",ex_cn:"我們需要一致的品質。",category:"形容詞"},
  {en:"complete",cn:"完整的",ex:"Submit a complete report.",ex_cn:"請提交完整報告。",category:"形容詞"},
  {en:"entire",cn:"整個的",ex:"The entire team agreed.",ex_cn:"整個團隊都同意。",category:"形容詞"},
  {en:"thorough",cn:"徹底的",ex:"Conduct a thorough investigation.",ex_cn:"進行徹底的調查。",category:"形容詞"},
  {en:"detailed",cn:"詳細的",ex:"Provide a detailed analysis.",ex_cn:"提供詳細分析。",category:"形容詞"},
  {en:"concise",cn:"簡潔的",ex:"Be concise in your reply.",ex_cn:"回覆請簡潔。",category:"形容詞"},
  {en:"clear",cn:"清楚的",ex:"Give clear instructions.",ex_cn:"給予清楚指示。",category:"形容詞"},
  {en:"vague",cn:"模糊的",ex:"His answer was too vague.",ex_cn:"他的回答太模糊。",category:"形容詞"},
  {en:"ambiguous",cn:"歧義的",ex:"The wording is ambiguous.",ex_cn:"措辭含糊不清。",category:"形容詞"},
  {en:"complex",cn:"複雜的",ex:"It's a complex issue.",ex_cn:"這是複雜問題。",category:"形容詞"},
  {en:"complicated",cn:"複雜的",ex:"The procedure is complicated.",ex_cn:"程序很複雜。",category:"形容詞"},
  {en:"simple",cn:"簡單的",ex:"We need a simple solution.",ex_cn:"我們需要簡單解決方案。",category:"形容詞"},
  {en:"straightforward",cn:"直接了當的",ex:"It's a straightforward task.",ex_cn:"這是個直截了當的任務。",category:"形容詞"},
  {en:"flexible",cn:"彈性的",ex:"We offer flexible working hours.",ex_cn:"我們提供彈性工時。",category:"形容詞"},
  {en:"rigid",cn:"嚴格的",ex:"The policy is rigid.",ex_cn:"政策很嚴格。",category:"形容詞"},
  {en:"strict",cn:"嚴格的",ex:"There's a strict deadline.",ex_cn:"期限很嚴格。",category:"形容詞"},
  {en:"lenient",cn:"寬容的",ex:"The policy is lenient.",ex_cn:"這個政策很寬容。",category:"形容詞"},
  {en:"moderate",cn:"適度的",ex:"We expect moderate growth.",ex_cn:"我們預期溫和成長。",category:"形容詞"},
  {en:"tentative",cn:"暫定的",ex:"The schedule is tentative.",ex_cn:"時程是暫定的。",category:"形容詞"},
  {en:"definitive",cn:"明確的、最終的",ex:"Give me a definitive answer.",ex_cn:"給我明確的答案。",category:"形容詞"},
  {en:"conclusive",cn:"決定性的",ex:"The evidence is conclusive.",ex_cn:"證據確鑿。",category:"形容詞"},
  {en:"decisive",cn:"決定性的",ex:"It was a decisive moment.",ex_cn:"那是關鍵時刻。",category:"形容詞"},
  {en:"contingent",cn:"視情況而定的",ex:"It's contingent on approval.",ex_cn:"這視批准而定。",category:"形容詞"},
  {en:"pertinent",cn:"相關的",ex:"Provide pertinent details.",ex_cn:"提供相關細節。",category:"形容詞"},
  {en:"redundant",cn:"多餘的、被裁員的",ex:"This information is redundant.",ex_cn:"這個資訊是多餘的。",category:"形容詞"},
  {en:"obsolete",cn:"過時的",ex:"The equipment is obsolete.",ex_cn:"設備已過時。",category:"形容詞"},
  {en:"rigorous",cn:"嚴格的",ex:"Rigorous testing is required.",ex_cn:"需要嚴格測試。",category:"形容詞"},
  {en:"stringent",cn:"嚴格的",ex:"We have stringent requirements.",ex_cn:"我們有嚴格要求。",category:"形容詞"},
  {en:"prudent",cn:"謹慎的",ex:"It's a prudent decision.",ex_cn:"這是謹慎的決定。",category:"形容詞"},
  {en:"judicious",cn:"明智的",ex:"Make judicious choices.",ex_cn:"做明智的選擇。",category:"形容詞"},
  {en:"astute",cn:"精明的",ex:"She's an astute investor.",ex_cn:"她是精明的投資人。",category:"形容詞"},
  {en:"savvy",cn:"精明的、有實務知識的",ex:"He's tech-savvy.",ex_cn:"他懂科技。",category:"形容詞"},
  {en:"seasoned",cn:"經驗豐富的",ex:"He's a seasoned professional.",ex_cn:"他是資深專業人士。",category:"形容詞"},
  {en:"veteran",cn:"資深的",ex:"She's a veteran employee.",ex_cn:"她是資深員工。",category:"形容詞"},
  {en:"incumbent",cn:"現任的",ex:"The incumbent president is popular.",ex_cn:"現任總裁很受歡迎。",category:"形容詞"},
  {en:"aspiring",cn:"有抱負的",ex:"He's an aspiring entrepreneur.",ex_cn:"他是有抱負的創業家。",category:"形容詞"},
  {en:"prospective",cn:"潛在的",ex:"Meet with prospective clients.",ex_cn:"與潛在客戶會面。",category:"形容詞"},
  {en:"preeminent",cn:"傑出的",ex:"She's a preeminent expert.",ex_cn:"她是傑出專家。",category:"形容詞"},
  {en:"unprecedented",cn:"史無前例的",ex:"We're seeing unprecedented growth.",ex_cn:"我們看到史無前例的成長。",category:"形容詞"},
  {en:"inevitable",cn:"不可避免的",ex:"Change is inevitable.",ex_cn:"改變是必然的。",category:"形容詞"},
  {en:"imminent",cn:"迫在眉睫的",ex:"The deadline is imminent.",ex_cn:"期限迫在眉睫。",category:"形容詞"},
  {en:"dramatic",cn:"戲劇性的",ex:"There's been a dramatic increase.",ex_cn:"有大幅增加。",category:"形容詞"},
  {en:"gradual",cn:"逐漸的",ex:"It's a gradual change.",ex_cn:"這是逐漸的改變。",category:"形容詞"},
  {en:"sudden",cn:"突然的",ex:"There was a sudden drop.",ex_cn:"突然下降。",category:"形容詞"},
  {en:"steep",cn:"陡峭的",ex:"Sales saw a steep decline.",ex_cn:"銷售急劇下降。",category:"形容詞"},
  {en:"modest",cn:"適度的、不大的",ex:"We saw modest improvement.",ex_cn:"我們看到微幅改善。",category:"形容詞"},
  {en:"slight",cn:"輕微的",ex:"There's a slight delay.",ex_cn:"有輕微延遲。",category:"形容詞"},
  {en:"notable",cn:"顯著的",ex:"It's a notable success.",ex_cn:"這是顯著的成功。",category:"形容詞"},
  {en:"remarkable",cn:"非凡的",ex:"It's a remarkable achievement.",ex_cn:"這是非凡成就。",category:"形容詞"},
  {en:"striking",cn:"顯著的、引人注目的",ex:"There's a striking difference.",ex_cn:"有顯著差異。",category:"形容詞"},
  {en:"steady",cn:"穩定的",ex:"We see steady growth.",ex_cn:"我們看到穩定成長。",category:"形容詞"},
  {en:"constant",cn:"持續不變的",ex:"Constant change is normal.",ex_cn:"持續變化是常態。",category:"形容詞"},
  {en:"popular",cn:"受歡迎的",ex:"It's a popular product.",ex_cn:"這是受歡迎的產品。",category:"形容詞"},
  {en:"successful",cn:"成功的",ex:"She had a successful career.",ex_cn:"她事業成功。",category:"形容詞"},
  {en:"profitable",cn:"獲利的",ex:"The business is profitable.",ex_cn:"業務獲利。",category:"形容詞"},
  {en:"affordable",cn:"負擔得起的",ex:"We offer affordable prices.",ex_cn:"我們提供平實價格。",category:"形容詞"},
  {en:"expensive",cn:"昂貴的",ex:"This brand is expensive.",ex_cn:"這個品牌很貴。",category:"形容詞"},
  {en:"luxurious",cn:"奢華的",ex:"The hotel is luxurious.",ex_cn:"這家飯店很奢華。",category:"形容詞"},
  {en:"convenient",cn:"方便的",ex:"It's a convenient location.",ex_cn:"這個地點很方便。",category:"形容詞"},
  {en:"inconvenient",cn:"不便的",ex:"The timing is inconvenient.",ex_cn:"時間不方便。",category:"形容詞"},
  {en:"comfortable",cn:"舒適的",ex:"The seats are comfortable.",ex_cn:"座位很舒適。",category:"形容詞"},
  {en:"spacious",cn:"寬敞的",ex:"The office is spacious.",ex_cn:"辦公室很寬敞。",category:"形容詞"},
  {en:"crowded",cn:"擁擠的",ex:"The train was crowded.",ex_cn:"電車很擁擠。",category:"形容詞"},
  {en:"quiet",cn:"安靜的",ex:"I prefer a quiet office.",ex_cn:"我偏好安靜的辦公室。",category:"形容詞"},
  {en:"noisy",cn:"吵雜的",ex:"The construction site is noisy.",ex_cn:"工地很吵。",category:"形容詞"},
  {en:"modern",cn:"現代的",ex:"It's a modern building.",ex_cn:"這是現代建築。",category:"形容詞"},
  {en:"traditional",cn:"傳統的",ex:"We honor traditional methods.",ex_cn:"我們尊重傳統方法。",category:"形容詞"},
  {en:"innovative",cn:"創新的",ex:"We use innovative techniques.",ex_cn:"我們使用創新技術。",category:"形容詞"},
  {en:"creative",cn:"創意的",ex:"She has a creative mind.",ex_cn:"她有創意。",category:"形容詞"},
  {en:"professional",cn:"專業的",ex:"Maintain a professional attitude.",ex_cn:"保持專業態度。",category:"形容詞"},
  {en:"however",cn:"然而",ex:"However, the result was different.",ex_cn:"然而,結果不同。",category:"連接詞"},
  {en:"nevertheless",cn:"儘管如此",ex:"Nevertheless, we proceeded.",ex_cn:"儘管如此,我們仍進行了。",category:"連接詞"},
  {en:"nonetheless",cn:"儘管如此",ex:"Nonetheless, the project succeeded.",ex_cn:"儘管如此,專案成功了。",category:"連接詞"},
  {en:"therefore",cn:"因此",ex:"Therefore, we decided to delay.",ex_cn:"因此,我們決定延後。",category:"連接詞"},
  {en:"consequently",cn:"結果",ex:"Consequently, sales dropped.",ex_cn:"結果,銷售下降。",category:"連接詞"},
  {en:"accordingly",cn:"因此",ex:"Plan accordingly.",ex_cn:"據此規劃。",category:"連接詞"},
  {en:"furthermore",cn:"此外",ex:"Furthermore, we should consider costs.",ex_cn:"此外,我們應考慮成本。",category:"連接詞"},
  {en:"moreover",cn:"此外",ex:"Moreover, the cost is high.",ex_cn:"此外,成本很高。",category:"連接詞"},
  {en:"besides",cn:"除...之外",ex:"Besides the manager, who was there?",ex_cn:"除了經理,還有誰在?",category:"連接詞"},
  {en:"regardless",cn:"不管",ex:"Regardless of cost, we proceed.",ex_cn:"不管成本,我們進行。",category:"連接詞"},
  {en:"despite",cn:"儘管",ex:"Despite the delay, we finished.",ex_cn:"儘管延誤,我們完成了。",category:"連接詞"},
  {en:"although",cn:"雖然",ex:"Although it was raining, we went.",ex_cn:"雖然下雨,我們還是去了。",category:"連接詞"},
  {en:"whereas",cn:"然而、相對地",ex:"Whereas others believe otherwise.",ex_cn:"然而其他人持不同看法。",category:"連接詞"},
  {en:"while",cn:"雖然、當...時",ex:"While waiting, I read a book.",ex_cn:"等待時,我讀了書。",category:"連接詞"},
  {en:"unless",cn:"除非",ex:"Unless we hurry, we'll be late.",ex_cn:"除非我們快點,否則會遲到。",category:"連接詞"},
  {en:"provided",cn:"假如",ex:"Provided that you agree, we proceed.",ex_cn:"假如你同意,我們進行。",category:"連接詞"},
  {en:"in case",cn:"以防",ex:"In case of emergency, call 119.",ex_cn:"緊急情況請打 119。",category:"連接詞"},
  {en:"due to",cn:"由於",ex:"Due to the rain, we postponed.",ex_cn:"由於下雨,我們延後了。",category:"連接詞"},
  {en:"owing to",cn:"由於",ex:"Owing to delays, we missed the meeting.",ex_cn:"由於延誤,我們錯過會議。",category:"連接詞"},
  {en:"thanks to",cn:"多虧",ex:"Thanks to your help, we succeeded.",ex_cn:"多虧你的幫忙,我們成功了。",category:"連接詞"},
  {en:"on behalf of",cn:"代表",ex:"On behalf of the team, thank you.",ex_cn:"代表團隊感謝你。",category:"連接詞"},
  {en:"aware of",cn:"察覺",ex:"Be aware of the risks.",ex_cn:"請察覺風險。",category:"連接詞"},
  {en:"capable of",cn:"能夠",ex:"She's capable of leading the team.",ex_cn:"她能夠領導團隊。",category:"連接詞"},
  {en:"responsible for",cn:"負責",ex:"She's responsible for marketing.",ex_cn:"她負責行銷。",category:"連接詞"},
  {en:"eligible for",cn:"有資格",ex:"You're eligible for promotion.",ex_cn:"你有升遷資格。",category:"連接詞"},
  {en:"entitled to",cn:"有權",ex:"Employees are entitled to vacation.",ex_cn:"員工有權休假。",category:"連接詞"},
  {en:"subject to",cn:"視...而定",ex:"Prices are subject to change.",ex_cn:"價格可能變動。",category:"連接詞"},
  {en:"committed to",cn:"致力於",ex:"We're committed to quality.",ex_cn:"我們致力於品質。",category:"連接詞"},
  {en:"dedicated to",cn:"專注於",ex:"She's dedicated to research.",ex_cn:"她致力於研究。",category:"連接詞"},
  {en:"opposed to",cn:"反對",ex:"I'm opposed to the plan.",ex_cn:"我反對該計畫。",category:"連接詞"},
  {en:"accustomed to",cn:"習慣於",ex:"I'm accustomed to working late.",ex_cn:"我習慣晚點工作。",category:"連接詞"},
  {en:"familiar with",cn:"熟悉",ex:"Are you familiar with this system?",ex_cn:"你熟悉這個系統嗎?",category:"連接詞"},
  {en:"essential to",cn:"至關重要",ex:"Communication is essential to success.",ex_cn:"溝通對成功至關重要。",category:"連接詞"},
  {en:"conducive to",cn:"有助於",ex:"The environment is conducive to learning.",ex_cn:"環境有助於學習。",category:"連接詞"},
  {en:"attributed to",cn:"歸因於",ex:"Success is attributed to teamwork.",ex_cn:"成功歸因於團隊合作。",category:"連接詞"},
  {en:"contrary to",cn:"與...相反",ex:"Contrary to expectations, we won.",ex_cn:"與預期相反,我們贏了。",category:"連接詞"},
  {en:"in lieu of",cn:"代替",ex:"Take a day off in lieu of overtime.",ex_cn:"用補休代替加班。",category:"連接詞"},
  {en:"in accordance with",cn:"依照",ex:"In accordance with the rules.",ex_cn:"依照規則。",category:"連接詞"},
  {en:"in compliance with",cn:"遵守",ex:"In compliance with the law.",ex_cn:"遵守法律。",category:"連接詞"},
  {en:"look into",cn:"調查",ex:"We'll look into the matter.",ex_cn:"我們會調查此事。",category:"連接詞"},
  {en:"look forward to",cn:"期待",ex:"I look forward to meeting you.",ex_cn:"我期待見到你。",category:"連接詞"},
  {en:"look over",cn:"檢查、瀏覽",ex:"Look over the document carefully.",ex_cn:"請仔細檢查文件。",category:"連接詞"},
  {en:"look up",cn:"查詢",ex:"Look up the word in the dictionary.",ex_cn:"在字典查單字。",category:"連接詞"},
  {en:"come up with",cn:"想出",ex:"She came up with a great idea.",ex_cn:"她想出了好點子。",category:"連接詞"},
  {en:"come across",cn:"偶然遇到",ex:"I came across an interesting article.",ex_cn:"我偶然看到有趣的文章。",category:"連接詞"},
  {en:"put off",cn:"延期",ex:"Don't put off important tasks.",ex_cn:"別延誤重要任務。",category:"連接詞"},
  {en:"put up with",cn:"忍受",ex:"I can't put up with the noise.",ex_cn:"我無法忍受噪音。",category:"連接詞"},
  {en:"put together",cn:"彙整、組合",ex:"Put together a presentation.",ex_cn:"請整理一份簡報。",category:"連接詞"},
  {en:"turn down",cn:"拒絕、調低",ex:"She turned down the offer.",ex_cn:"她拒絕了邀約。",category:"連接詞"},
  {en:"turn in",cn:"繳交、上交",ex:"Turn in the report by Friday.",ex_cn:"請在週五前繳交報告。",category:"連接詞"},
  {en:"turn out",cn:"結果是",ex:"It turned out well.",ex_cn:"結果很好。",category:"連接詞"},
  {en:"take over",cn:"接管",ex:"She took over the project.",ex_cn:"她接管了專案。",category:"連接詞"},
  {en:"take on",cn:"承擔",ex:"I took on more responsibility.",ex_cn:"我承擔了更多責任。",category:"連接詞"},
  {en:"take off",cn:"起飛、脫下",ex:"The plane took off on time.",ex_cn:"飛機準時起飛。",category:"連接詞"},
  {en:"take place",cn:"舉行、發生",ex:"The event takes place tomorrow.",ex_cn:"活動明天舉行。",category:"連接詞"},
  {en:"set up",cn:"設置、建立",ex:"Set up a meeting for next week.",ex_cn:"安排下週的會議。",category:"連接詞"},
  {en:"set aside",cn:"撥出(時間/錢)",ex:"Set aside time for planning.",ex_cn:"撥出時間規劃。",category:"連接詞"},
  {en:"carry out",cn:"執行",ex:"Carry out the plan immediately.",ex_cn:"立刻執行計畫。",category:"連接詞"},
  {en:"carry on",cn:"繼續",ex:"Please carry on with your work.",ex_cn:"請繼續你的工作。",category:"連接詞"},
  {en:"get along with",cn:"和...相處",ex:"I get along well with my colleagues.",ex_cn:"我和同事相處融洽。",category:"連接詞"},
  {en:"get back to",cn:"回覆",ex:"I'll get back to you tomorrow.",ex_cn:"我明天回覆你。",category:"連接詞"},
  {en:"hand in",cn:"繳交",ex:"Hand in the assignment by noon.",ex_cn:"中午前繳交作業。",category:"連接詞"},
  {en:"hand out",cn:"分發",ex:"Hand out the brochures at the event.",ex_cn:"活動時分發手冊。",category:"連接詞"},
  {en:"fill out",cn:"填寫",ex:"Fill out the form completely.",ex_cn:"請完整填寫表格。",category:"連接詞"},
  {en:"fill in",cn:"填寫",ex:"Fill in your name and email.",ex_cn:"請填寫姓名和電郵。",category:"連接詞"},
  {en:"sign up",cn:"報名",ex:"Sign up for the workshop online.",ex_cn:"請線上報名工作坊。",category:"連接詞"},
  {en:"check out",cn:"結帳、查看",ex:"Check out at the front desk.",ex_cn:"在櫃台辦理退房。",category:"連接詞"},
  {en:"check in",cn:"辦理入住",ex:"Check in starts at 3 PM.",ex_cn:"下午 3 點開始辦理入住。",category:"連接詞"},
  {en:"drop off",cn:"放下、送達",ex:"Drop off the package at reception.",ex_cn:"把包裹放在櫃台。",category:"連接詞"},
  {en:"pick up",cn:"撿起、接送",ex:"I'll pick you up at 8.",ex_cn:"我 8 點來接你。",category:"連接詞"},
  {en:"call back",cn:"回電",ex:"I'll call you back later.",ex_cn:"我稍後回電給你。",category:"連接詞"},
  {en:"call off",cn:"取消",ex:"The meeting was called off.",ex_cn:"會議取消了。",category:"連接詞"},
  {en:"run out of",cn:"用完",ex:"We're running out of supplies.",ex_cn:"我們的補給品快用完了。",category:"連接詞"},
  {en:"end up",cn:"最後變成",ex:"We ended up working late.",ex_cn:"我們最後工作到很晚。",category:"連接詞"},
  {en:"affect",cn:"影響(動詞)",ex:"Weather affects sales.",ex_cn:"天氣影響銷售。",category:"連接詞"},
  {en:"effect",cn:"影響(名詞)",ex:"There's a side effect.",ex_cn:"有副作用。",category:"連接詞"},
  {en:"except",cn:"除...之外",ex:"Everyone except John attended.",ex_cn:"除了 John,大家都出席了。",category:"連接詞"},
  {en:"advice",cn:"建議(名詞)",ex:"Thanks for the good advice.",ex_cn:"謝謝你的好建議。",category:"連接詞"},
  {en:"advise",cn:"建議(動詞)",ex:"I advise you to take a break.",ex_cn:"我建議你休息一下。",category:"連接詞"},
  {en:"complement",cn:"互補",ex:"These products complement each other.",ex_cn:"這些產品互補。",category:"連接詞"},
  {en:"compliment",cn:"稱讚",ex:"Thank you for the compliment.",ex_cn:"謝謝你的稱讚。",category:"連接詞"},
  {en:"principal",cn:"主要的、校長",ex:"The principal reason is cost.",ex_cn:"主要原因是成本。",category:"連接詞"},
  {en:"principle",cn:"原則",ex:"Stick to your principles.",ex_cn:"堅守你的原則。",category:"連接詞"},
  {en:"stationary",cn:"靜止的",ex:"Keep the camera stationary.",ex_cn:"保持相機靜止。",category:"連接詞"},
  {en:"stationery",cn:"文具",ex:"Order more office stationery.",ex_cn:"再訂一些辦公文具。",category:"連接詞"},
  {en:"personal",cn:"個人的",ex:"Don't share personal information.",ex_cn:"別分享個人資訊。",category:"連接詞"},
  {en:"economic",cn:"經濟的",ex:"Economic growth is steady.",ex_cn:"經濟成長穩定。",category:"連接詞"},
  {en:"economical",cn:"節約的",ex:"It's an economical choice.",ex_cn:"這是划算的選擇。",category:"連接詞"},
  {en:"historic",cn:"歷史性的",ex:"It was a historic moment.",ex_cn:"那是歷史性時刻。",category:"連接詞"},
  {en:"historical",cn:"歷史的",ex:"I love historical novels.",ex_cn:"我喜歡歷史小說。",category:"連接詞"},
  {en:"respectful",cn:"尊敬的",ex:"Be respectful to colleagues.",ex_cn:"對同事保持尊重。",category:"連接詞"},
  {en:"respective",cn:"各自的",ex:"Return to your respective offices.",ex_cn:"請回到各自的辦公室。",category:"連接詞"},
  {en:"considerate",cn:"體貼的",ex:"He's a considerate boss.",ex_cn:"他是體貼的老闆。",category:"連接詞"},
  {en:"attain",cn:"達成",ex:"She attained her career goals.",ex_cn:"她達成了職涯目標。",category:"連接詞"},
  {en:"obtain",cn:"取得",ex:"Obtain a license first.",ex_cn:"請先取得執照。",category:"連接詞"},
  {en:"retain",cn:"保留",ex:"We need to retain top talent.",ex_cn:"我們需要留住頂尖人才。",category:"連接詞"},
  {en:"sustain",cn:"維持",ex:"Sustain growth over time.",ex_cn:"長期維持成長。",category:"連接詞"},
  {en:"undergo",cn:"經歷",ex:"We're undergoing changes.",ex_cn:"我們正在經歷改變。",category:"連接詞"},
  {en:"undertake",cn:"從事、承擔",ex:"She undertook a major project.",ex_cn:"她承擔了重大專案。",category:"連接詞"},
  {en:"yield",cn:"產生、讓步",ex:"The investment yielded great results.",ex_cn:"這項投資產生了很好的結果。",category:"連接詞"},
  {en:"exceed",cn:"超過",ex:"Sales exceeded expectations.",ex_cn:"銷售超出預期。",category:"連接詞"},
  {en:"acquire",cn:"獲得、收購",ex:"The firm acquired a competitor.",ex_cn:"該公司收購了競爭對手。",category:"高階商業"},
  {en:"acquisition",cn:"收購",ex:"The acquisition was finalized.",ex_cn:"收購案敲定了。",category:"高階商業"},
  {en:"merger",cn:"合併",ex:"The merger was finalized last week.",ex_cn:"合併案上週敲定。",category:"高階商業"},
  {en:"alliance",cn:"聯盟",ex:"We formed a strategic alliance.",ex_cn:"我們建立了策略聯盟。",category:"高階商業"},
  {en:"partnership",cn:"合作關係",ex:"We formed a new partnership.",ex_cn:"我們建立了新的合作關係。",category:"高階商業"},
  {en:"collaboration",cn:"合作",ex:"We have close collaboration.",ex_cn:"我們有密切合作。",category:"高階商業"},
  {en:"subsidiary",cn:"子公司",ex:"It's a subsidiary of a Japanese firm.",ex_cn:"它是一家日本公司的子公司。",category:"高階商業"},
  {en:"affiliate",cn:"分支機構",ex:"Our overseas affiliate handles this.",ex_cn:"我們的海外分支處理這個。",category:"高階商業"},
  {en:"conglomerate",cn:"大型企業集團",ex:"It's a media conglomerate.",ex_cn:"這是媒體集團。",category:"高階商業"},
  {en:"startup",cn:"新創公司",ex:"She founded a tech startup.",ex_cn:"她創立了科技新創。",category:"高階商業"},
  {en:"entrepreneur",cn:"創業家",ex:"He's a young entrepreneur.",ex_cn:"他是年輕創業家。",category:"高階商業"},
  {en:"venture",cn:"創投、企業",ex:"We launched a joint venture.",ex_cn:"我們成立了合資企業。",category:"高階商業"},
  {en:"initiative",cn:"倡議、新方案",ex:"She launched a green initiative.",ex_cn:"她發起綠色方案。",category:"高階商業"},
  {en:"expansion",cn:"擴張",ex:"International expansion is our goal.",ex_cn:"國際擴張是我們的目標。",category:"高階商業"},
  {en:"diversify",cn:"多元化",ex:"Diversify your investments.",ex_cn:"請分散投資。",category:"高階商業"},
  {en:"streamline",cn:"精簡、簡化流程",ex:"We streamlined operations.",ex_cn:"我們精簡了作業。",category:"高階商業"},
  {en:"optimize",cn:"最佳化",ex:"Optimize the workflow.",ex_cn:"最佳化工作流程。",category:"高階商業"},
  {en:"leverage",cn:"善用、槓桿",ex:"Leverage technology to save time.",ex_cn:"善用科技節省時間。",category:"高階商業"},
  {en:"facilitate",cn:"促進、協助",ex:"The system facilitates communication.",ex_cn:"系統促進溝通。",category:"高階商業"},
  {en:"enhance",cn:"提升",ex:"Enhance product quality.",ex_cn:"提升產品品質。",category:"高階商業"},
  {en:"accelerate",cn:"加速",ex:"Accelerate growth this year.",ex_cn:"今年加速成長。",category:"高階商業"},
  {en:"anticipate",cn:"預期、預料",ex:"We anticipate strong sales.",ex_cn:"我們預期銷售強勁。",category:"高階商業"},
  {en:"incorporate",cn:"納入、合併",ex:"We incorporated their feedback.",ex_cn:"我們納入了他們的回饋。",category:"高階商業"},
  {en:"consolidate",cn:"合併、鞏固",ex:"We consolidated departments.",ex_cn:"我們合併了部門。",category:"高階商業"},
  {en:"delegate",cn:"授權、委派",ex:"Delegate tasks to your team.",ex_cn:"授權任務給團隊。",category:"高階商業"},
  {en:"delegation",cn:"授權、代表團",ex:"A trade delegation visited us.",ex_cn:"貿易代表團來訪。",category:"高階商業"},
  {en:"mandate",cn:"授權、命令",ex:"Government mandate requires this.",ex_cn:"政府命令要求此事。",category:"高階商業"},
  {en:"jurisdiction",cn:"管轄權",ex:"It's outside our jurisdiction.",ex_cn:"這超出我們的管轄權。",category:"高階商業"},
  {en:"articulate",cn:"清楚表達",ex:"She can articulate complex ideas.",ex_cn:"她能清楚表達複雜想法。",category:"高階商業"},
  {en:"communicate",cn:"溝通",ex:"Communicate effectively with clients.",ex_cn:"與客戶有效溝通。",category:"高階商業"},
  {en:"convey",cn:"傳達",ex:"Convey the message clearly.",ex_cn:"清楚傳達訊息。",category:"高階商業"},
  {en:"underscore",cn:"強調",ex:"This underscores the issue.",ex_cn:"這強調了問題。",category:"高階商業"},
  {en:"commend",cn:"讚揚",ex:"The CEO commended the team.",ex_cn:"執行長讚揚了團隊。",category:"高階商業"},
  {en:"attribute",cn:"歸功於",ex:"Attribute success to teamwork.",ex_cn:"將成功歸功於團隊合作。",category:"高階商業"},
  {en:"credit",cn:"歸功於",ex:"Credit the team for the success.",ex_cn:"感謝團隊的成功。",category:"高階商業"},
  {en:"devote",cn:"致力、奉獻",ex:"Devote efforts to quality.",ex_cn:"投入心力於品質。",category:"高階商業"},
  {en:"aspire",cn:"嚮往、有抱負",ex:"She aspires to leadership.",ex_cn:"她渴望成為領導者。",category:"高階商業"},
  {en:"strive",cn:"努力",ex:"Strive for excellence.",ex_cn:"追求卓越。",category:"高階商業"},
  {en:"endeavor",cn:"努力",ex:"We endeavor to improve service.",ex_cn:"我們努力改善服務。",category:"高階商業"},
  {en:"pursue",cn:"追求",ex:"Pursue your dreams.",ex_cn:"追求你的夢想。",category:"高階商業"},
  {en:"embark",cn:"開始(旅程/事業)",ex:"Embark on a new project.",ex_cn:"啟動新專案。",category:"高階商業"},
  {en:"explore",cn:"探索",ex:"Explore new opportunities.",ex_cn:"探索新機會。",category:"高階商業"},
  {en:"delve",cn:"深入探討",ex:"Delve into the details.",ex_cn:"深入探討細節。",category:"高階商業"},
  {en:"contemplate",cn:"考慮",ex:"Contemplate retirement options.",ex_cn:"考慮退休選項。",category:"高階商業"},
  {en:"deliberate",cn:"深思熟慮",ex:"Deliberate carefully before deciding.",ex_cn:"決定前仔細考慮。",category:"高階商業"},
  {en:"withstand",cn:"經得住",ex:"Withstand market pressure.",ex_cn:"經得住市場壓力。",category:"高階商業"},
  {en:"foresee",cn:"預見",ex:"We foresee challenges ahead.",ex_cn:"我們預見前方有挑戰。",category:"高階商業"},
  {en:"override",cn:"推翻、忽略",ex:"The CEO overrode the decision.",ex_cn:"執行長推翻了決定。",category:"高階商業"},
  {en:"abide",cn:"遵守",ex:"Abide by the rules.",ex_cn:"遵守規則。",category:"高階商業"},
  {en:"adhere",cn:"遵守、附著",ex:"Adhere to standards strictly.",ex_cn:"嚴格遵守標準。",category:"高階商業"},
  {en:"refrain",cn:"克制",ex:"Please refrain from smoking.",ex_cn:"請勿吸菸。",category:"高階商業"},
  {en:"abstain",cn:"戒除",ex:"Abstain from voting if conflicted.",ex_cn:"若有衝突請棄權。",category:"高階商業"},
  {en:"surpass",cn:"超越",ex:"Surpass previous records.",ex_cn:"超越先前紀錄。",category:"高階商業"},
  {en:"outperform",cn:"表現優於",ex:"We outperform our competitors.",ex_cn:"我們表現勝過競爭對手。",category:"高階商業"},
  {en:"eclipse",cn:"使...黯然失色",ex:"Their success eclipsed all rivals.",ex_cn:"他們的成功使對手黯然失色。",category:"高階商業"},
  {en:"rise",cn:"上升",ex:"Prices continue to rise.",ex_cn:"價格持續上升。",category:"高階商業"},
  {en:"fall",cn:"下降",ex:"Sales fell last quarter.",ex_cn:"上季銷售下降。",category:"高階商業"},
  {en:"soar",cn:"飆升",ex:"Stocks soared this morning.",ex_cn:"股價今早飆升。",category:"高階商業"},
  {en:"plummet",cn:"暴跌",ex:"The stock plummeted overnight.",ex_cn:"股價一夜暴跌。",category:"高階商業"},
  {en:"surge",cn:"激增",ex:"Demand surged this month.",ex_cn:"本月需求激增。",category:"高階商業"},
  {en:"slump",cn:"下滑、不景氣",ex:"The market is in a slump.",ex_cn:"市場處於低迷。",category:"高階商業"},
  {en:"fluctuate",cn:"波動",ex:"Prices fluctuate daily.",ex_cn:"價格每日波動。",category:"高階商業"},
  {en:"stabilize",cn:"穩定",ex:"The market stabilized.",ex_cn:"市場穩定了。",category:"高階商業"},
  {en:"peak",cn:"高峰",ex:"Sales reached a peak in December.",ex_cn:"12 月銷售達到高峰。",category:"高階商業"},
  {en:"plateau",cn:"達到穩定狀態",ex:"Sales plateaued this year.",ex_cn:"今年銷售持平。",category:"高階商業"},
  {en:"rebound",cn:"反彈",ex:"Stocks rebounded after the drop.",ex_cn:"股市下跌後反彈。",category:"高階商業"},
  {en:"remind",cn:"提醒",ex:"Remind me about the meeting.",ex_cn:"請提醒我開會。",category:"高階商業"},
  {en:"blame",cn:"責怪",ex:"Don't blame the team.",ex_cn:"別責怪團隊。",category:"高階商業"},
  {en:"accuse",cn:"指控",ex:"He was accused of negligence.",ex_cn:"他被指控疏忽。",category:"高階商業"},
  {en:"count on",cn:"依靠",ex:"You can count on me.",ex_cn:"你可以依靠我。",category:"高階商業"},
  {en:"compose",cn:"組成",ex:"The team is composed of experts.",ex_cn:"團隊由專家組成。",category:"高階商業"},
  {en:"entail",cn:"需要、涉及",ex:"This entails additional work.",ex_cn:"這需要額外工作。",category:"高階商業"},
  {en:"comparable",cn:"可比擬的",ex:"It's comparable to last year.",ex_cn:"可與去年相比。",category:"高階商業"},
  {en:"comparable to",cn:"可比擬的",ex:"Sales are comparable to last year.",ex_cn:"銷售可與去年相比。",category:"高階商業"},
  {en:"in conjunction with",cn:"與...一起",ex:"In conjunction with marketing.",ex_cn:"與行銷一起。",category:"高階商業"},
  {en:"pertain",cn:"有關",ex:"These rules pertain to all staff.",ex_cn:"這些規則適用所有員工。",category:"高階商業"},
  {en:"prevail",cn:"盛行、勝出",ex:"Truth will prevail.",ex_cn:"真理會勝出。",category:"高階商業"},
  {en:"endure",cn:"忍受、持續",ex:"We must endure difficulties.",ex_cn:"我們必須忍受困難。",category:"高階商業"},
  {en:"subsidize",cn:"補貼",ex:"The government subsidizes farmers.",ex_cn:"政府補貼農民。",category:"高階商業"},
  {en:"subsidy",cn:"補貼",ex:"Apply for the subsidy online.",ex_cn:"請線上申請補貼。",category:"高階商業"},
  {en:"incentive",cn:"激勵、誘因",ex:"Offer incentives to top performers.",ex_cn:"提供誘因給頂尖表現者。",category:"高階商業"},
  {en:"reward",cn:"獎勵",ex:"Hard work deserves rewards.",ex_cn:"努力值得獎勵。",category:"高階商業"},
  {en:"recognition",cn:"認可、表揚",ex:"She received recognition for her work.",ex_cn:"她的工作獲得認可。",category:"高階商業"},
  {en:"commendation",cn:"表揚",ex:"Receive a commendation for service.",ex_cn:"因服務獲得表揚。",category:"高階商業"},
  {en:"morale",cn:"士氣",ex:"Team morale is high.",ex_cn:"團隊士氣高昂。",category:"高階商業"},
  {en:"motivation",cn:"動機",ex:"Strong motivation drives success.",ex_cn:"強烈動機驅動成功。",category:"高階商業"},
  {en:"allocate",cn:"分配",ex:"Allocate resources wisely.",ex_cn:"明智地分配資源。",category:"高階商業"},
  {en:"allocation",cn:"分配",ex:"Budget allocation is fair.",ex_cn:"預算分配公平。",category:"高階商業"},
  {en:"apportion",cn:"分攤",ex:"Apportion costs among departments.",ex_cn:"在部門間分攤成本。",category:"高階商業"},
  {en:"encompass",cn:"包含、涵蓋",ex:"The plan encompasses all areas.",ex_cn:"計畫涵蓋所有領域。",category:"高階商業"},
  {en:"comprehend",cn:"理解",ex:"I comprehend the issue now.",ex_cn:"我現在理解問題了。",category:"高階商業"},
  {en:"perceive",cn:"感知、認為",ex:"How do customers perceive us?",ex_cn:"顧客如何看待我們?",category:"高階商業"},
  {en:"perception",cn:"看法、感知",ex:"Customer perception matters.",ex_cn:"顧客看法很重要。",category:"高階商業"},
  {en:"interpret",cn:"解讀",ex:"Interpret the data carefully.",ex_cn:"請仔細解讀資料。",category:"高階商業"},
  {en:"interpretation",cn:"解讀、詮釋",ex:"Different interpretations exist.",ex_cn:"存在不同詮釋。",category:"高階商業"},
];


// ============================================================
// 工具函式
// ============================================================
const STORAGE_KEY_DATA = 'toeic_vocab_data_v2';
const STORAGE_KEY_STATS = 'toeic_vocab_stats_v2';
const STORAGE_KEY_BATCH = 'toeic_vocab_batch_v2';

const BATCH_SIZE = 50;
const INITIAL_BATCH = 110; // 初始已載入字數

const initWordState = (word) => ({
  ...word,
  weight: 1.0,
  correct: 0,
  wrong: 0,
  streak: 0,
  mastered: false,
  lastSeen: null,
});

const weightedPick = (words) => {
  const totalWeight = words.reduce((sum, w) => sum + w.weight, 0);
  let r = Math.random() * totalWeight;
  for (const word of words) {
    r -= word.weight;
    if (r <= 0) return word;
  }
  return words[0];
};

const pickDistractors = (correctWord, allWords, count = 3) => {
  const sameCategory = allWords.filter(w => w.en !== correctWord.en && w.category === correctWord.category);
  const otherCategory = allWords.filter(w => w.en !== correctWord.en && w.category !== correctWord.category);
  const pool = sameCategory.length >= count ? sameCategory : [...sameCategory, ...otherCategory];
  return [...pool].sort(() => Math.random() - 0.5).slice(0, count);
};

// ============================================================
// 主元件
// ============================================================
export default function App() {
  const [view, setView] = useState('quiz');
  const [words, setWords] = useState([]);
  const [loadedCount, setLoadedCount] = useState(INITIAL_BATCH);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalAnswered: 0, totalCorrect: 0 });
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('signedOut'); // signedOut | syncing | synced | failed
  const syncTimeoutRef = useRef(null);
  const wordsRef = useRef([]);
  const statsRef = useRef({ totalAnswered: 0, totalCorrect: 0 });
  const loadedCountRef = useRef(INITIAL_BATCH);
  
  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    // Load from localStorage (sync, immediate)
    let savedWords = null;
    let savedCount = INITIAL_BATCH;

    try {
      const raw = localStorage.getItem(STORAGE_KEY_DATA);
      if (raw) savedWords = JSON.parse(raw);
    } catch (e) {}

    try {
      const rawCount = localStorage.getItem(STORAGE_KEY_BATCH);
      if (rawCount) savedCount = parseInt(rawCount);
    } catch (e) {}

    if (savedWords && Array.isArray(savedWords) && savedWords.length > 0) {
      setWords(savedWords);
      wordsRef.current = savedWords;
      setLoadedCount(savedCount);
      loadedCountRef.current = savedCount;
    } else {
      const initial = FULL_VOCAB.slice(0, INITIAL_BATCH).map(initWordState);
      setWords(initial);
      wordsRef.current = initial;
      setLoadedCount(INITIAL_BATCH);
      loadedCountRef.current = INITIAL_BATCH;
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(initial));
      localStorage.setItem(STORAGE_KEY_BATCH, String(INITIAL_BATCH));
    }

    try {
      const rawStats = localStorage.getItem(STORAGE_KEY_STATS);
      if (rawStats) {
        const s = JSON.parse(rawStats);
        setStats(s);
        statsRef.current = s;
      }
    } catch (e) {}

    setLoading(false);
  }, []);

  // Firebase auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setSyncStatus('syncing');
        try {
          const ref = doc(db, 'users', firebaseUser.uid, 'toeic-game', 'progress');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const data = snap.data();
            const cloudWords = data.words || [];
            const cloudStats = data.stats || { totalAnswered: 0, totalCorrect: 0 };
            const cloudBatch = data.batchCount || INITIAL_BATCH;
            setWords(cloudWords);
            wordsRef.current = cloudWords;
            setStats(cloudStats);
            statsRef.current = cloudStats;
            setLoadedCount(cloudBatch);
            loadedCountRef.current = cloudBatch;
            localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(cloudWords));
            localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(cloudStats));
            localStorage.setItem(STORAGE_KEY_BATCH, String(cloudBatch));
            setToast({ msg: '雲端進度已載入', type: 'success' });
            setTimeout(() => setToast(null), 2200);
          } else {
            // No cloud data yet — upload local data
            await setDoc(ref, {
              words: wordsRef.current,
              batchCount: loadedCountRef.current,
              stats: statsRef.current,
              updatedAt: serverTimestamp(),
            });
          }
          setSyncStatus('synced');
        } catch (e) {
          setSyncStatus('failed');
        }
      } else {
        setSyncStatus('signedOut');
      }
    });
    return unsubscribe;
  }, []);
  
  const syncToFirestore = () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    setSyncStatus('syncing');
    syncTimeoutRef.current = setTimeout(async () => {
      try {
        const ref = doc(db, 'users', currentUser.uid, 'toeic-game', 'progress');
        await setDoc(ref, {
          words: wordsRef.current,
          batchCount: loadedCountRef.current,
          stats: statsRef.current,
          updatedAt: serverTimestamp(),
        });
        setSyncStatus('synced');
      } catch (e) {
        setSyncStatus('failed');
      }
    }, 2000);
  };

  const saveWords = (newWords) => {
    setWords(newWords);
    wordsRef.current = newWords;
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(newWords));
    syncToFirestore();
  };

  const saveStats = (newStats) => {
    setStats(newStats);
    statsRef.current = newStats;
    localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(newStats));
    syncToFirestore();
  };

  const saveBatchCount = (count) => {
    setLoadedCount(count);
    loadedCountRef.current = count;
    localStorage.setItem(STORAGE_KEY_BATCH, String(count));
    syncToFirestore();
  };
  
  const loadNextBatch = async () => {
    const next = Math.min(loadedCount + BATCH_SIZE, FULL_VOCAB.length);
    if (next === loadedCount) {
      showToast('字庫已全部載入', 'info');
      return;
    }
    const newWords = FULL_VOCAB.slice(loadedCount, next).map(initWordState);
    const existingEns = new Set(words.map(w => w.en.toLowerCase()));
    const filtered = newWords.filter(w => !existingEns.has(w.en.toLowerCase()));
    await saveWords([...words, ...filtered]);
    await saveBatchCount(next);
    showToast(`已載入 ${filtered.length} 個新字`, 'success');
  };
  
  const loadAllRemaining = async () => {
    if (loadedCount >= FULL_VOCAB.length) {
      showToast('字庫已全部載入', 'info');
      return;
    }
    const newWords = FULL_VOCAB.slice(loadedCount).map(initWordState);
    const existingEns = new Set(words.map(w => w.en.toLowerCase()));
    const filtered = newWords.filter(w => !existingEns.has(w.en.toLowerCase()));
    await saveWords([...words, ...filtered]);
    await saveBatchCount(FULL_VOCAB.length);
    showToast(`衝刺模式啟動!載入 ${filtered.length} 字`, 'success');
  };
  
  const importWords = async (parsedWords) => {
    const existingEns = new Set(words.map(w => w.en.toLowerCase()));
    const filtered = parsedWords
      .filter(w => !existingEns.has(w.en.toLowerCase()))
      .map(initWordState);
    if (filtered.length === 0) {
      showToast('沒有新字可匯入(都已存在)', 'info');
      return 0;
    }
    await saveWords([...words, ...filtered]);
    showToast(`匯入了 ${filtered.length} 個新字`, 'success');
    return filtered.length;
  };
  
  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      setToast({ msg: '登入失敗', type: 'error' });
      setTimeout(() => setToast(null), 2200);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setToast({ msg: '已登出', type: 'info' });
    setTimeout(() => setToast(null), 2200);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-stone-400 text-sm tracking-widest">読み込み中...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-stone-50" style={{ fontFamily: "'Noto Serif JP', 'Songti SC', serif" }}>
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative">
        <Header words={words} loadedCount={loadedCount} totalAvailable={FULL_VOCAB.length} user={user} syncStatus={syncStatus} onSignIn={handleSignIn} onSignOut={handleSignOut} />
        
        <div className="flex-1 px-5 pb-24">
          {view === 'quiz' && <QuizView words={words} saveWords={saveWords} stats={stats} saveStats={saveStats} showToast={showToast} />}
          {view === 'mastered' && <MasteredView words={words} saveWords={saveWords} />}
          {view === 'add' && <AddView words={words} saveWords={saveWords} setView={setView} importWords={importWords} />}
          {view === 'library' && <LibraryView loadedCount={loadedCount} totalAvailable={FULL_VOCAB.length} loadNextBatch={loadNextBatch} loadAllRemaining={loadAllRemaining} batchSize={BATCH_SIZE} />}
          {view === 'stats' && <StatsView words={words} stats={stats} />}
        </div>
        
        <BottomNav view={view} setView={setView} />
        
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </div>
    </div>
  );
}

// ============================================================
// Toast
// ============================================================
function Toast({ msg, type }) {
  const colorClass = type === 'success' ? 'bg-emerald-700' : type === 'error' ? 'bg-rose-700' : 'bg-stone-700';
  return (
    <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 ${colorClass} text-white text-xs px-4 py-2.5 rounded-sm tracking-wider z-50 animate-[slideUp_0.3s_ease-out]`}>
      {msg}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translate(-50%, 10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// Header
// ============================================================
function Header({ words, loadedCount, totalAvailable, user, syncStatus, onSignIn, onSignOut }) {
  const activeCount = words.filter(w => !w.mastered).length;
  const masteredCount = words.filter(w => w.mastered).length;
  const displayName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || '';

  return (
    <header className="px-5 pt-8 pb-4 border-b border-stone-200">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-1">TOEIC 800</div>
          <h1 className="text-xl text-stone-800" style={{ fontFamily: "'Noto Serif JP', serif", fontWeight: 500 }}>
            單字修行
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[10px] tracking-wider text-stone-400">出題池 / 已掌握</div>
          <div className="text-sm text-stone-600 tabular-nums">
            {activeCount} <span className="text-stone-300">/</span> {masteredCount}
          </div>
          <div className="text-[10px] tracking-wider text-stone-400 mt-0.5 tabular-nums">
            字庫 {loadedCount} / {totalAvailable}
          </div>
          <button
            onClick={user ? onSignOut : onSignIn}
            className="mt-2 flex items-center gap-1.5 ml-auto text-[10px] tracking-wider text-stone-400 hover:text-stone-600 transition"
          >
            {user ? (
              <>
                <span className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  syncStatus === 'synced' ? 'bg-emerald-400' :
                  syncStatus === 'syncing' ? 'bg-stone-400 animate-pulse' :
                  syncStatus === 'failed' ? 'bg-rose-400' : 'bg-stone-300'
                }`} />
                {displayName}
              </>
            ) : '登入同步'}
          </button>
        </div>
      </div>
    </header>
  );
}

// ============================================================
// 出題畫面
// ============================================================
function QuizView({ words, saveWords, stats, saveStats }) {
  const [currentWord, setCurrentWord] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  
  const activeWords = useMemo(() => words.filter(w => !w.mastered), [words]);
  
  const generateQuestion = () => {
    if (activeWords.length < 4) {
      setCurrentWord(null);
      return;
    }
    const word = weightedPick(activeWords);
    const distractors = pickDistractors(word, words, 3);
    const allOptions = [word, ...distractors].sort(() => Math.random() - 0.5);
    setCurrentWord(word);
    setOptions(allOptions);
    setSelected(null);
    setShowAnswer(false);
  };
  
  useEffect(() => {
    if (activeWords.length >= 4 && !currentWord) {
      generateQuestion();
    }
  }, [activeWords.length]);
  
  const handleAnswer = (option) => {
    if (showAnswer) return;
    setSelected(option);
    setShowAnswer(true);
    
    const isCorrect = option.en === currentWord.en;
    const newWords = words.map(w => {
      if (w.en !== currentWord.en) return w;
      if (isCorrect) {
        return { ...w, correct: w.correct + 1, streak: w.streak + 1, weight: Math.max(0.2, w.weight * 0.7), lastSeen: Date.now() };
      } else {
        return { ...w, wrong: w.wrong + 1, streak: 0, weight: Math.min(5, w.weight * 2), lastSeen: Date.now() };
      }
    });
    saveWords(newWords);
    saveStats({ totalAnswered: stats.totalAnswered + 1, totalCorrect: stats.totalCorrect + (isCorrect ? 1 : 0) });
  };
  
  const handleMaster = () => {
    const newWords = words.map(w => w.en === currentWord.en ? { ...w, mastered: true } : w);
    saveWords(newWords);
    generateQuestion();
  };
  
  if (activeWords.length < 4) {
    return (
      <div className="pt-20 text-center">
        <div className="text-stone-300 text-6xl mb-4">禅</div>
        <p className="text-stone-600 mb-2">出題池單字不足</p>
        <p className="text-stone-400 text-sm">請從「字庫」載入更多單字,或從「已掌握」復原</p>
      </div>
    );
  }
  
  if (!currentWord) {
    return <div className="pt-20 text-center text-stone-400">準備中...</div>;
  }
  
  return (
    <div className="pt-6">
      <div className="flex items-center justify-between mb-6 text-[10px] tracking-widest text-stone-400">
        <span>類別 · {currentWord.category}</span>
        <span>
          答對 {currentWord.correct} · 答錯 {currentWord.wrong}
          {currentWord.streak >= 2 && <span className="ml-2 text-emerald-600">連對 {currentWord.streak}</span>}
        </span>
      </div>
      
      <div className="bg-white rounded-sm border border-stone-200 p-8 mb-6 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-stone-800" />
        <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-3">QUESTION</div>
        <h2 className="text-3xl text-stone-800 mb-1" style={{ fontFamily: "'EB Garamond', 'Noto Serif JP', serif", fontWeight: 500, letterSpacing: '0.02em' }}>
          {currentWord.en}
        </h2>
      </div>
      
      <div className="space-y-2.5 mb-6">
        {options.map((opt, i) => {
          const isCorrect = opt.en === currentWord.en;
          const isSelected = selected?.en === opt.en;
          let bgClass = 'bg-white border-stone-200 hover:border-stone-400 active:scale-[0.99]';
          let textClass = 'text-stone-700';
          if (showAnswer) {
            if (isCorrect) { bgClass = 'bg-emerald-50 border-emerald-400'; textClass = 'text-emerald-900'; }
            else if (isSelected) { bgClass = 'bg-rose-50 border-rose-400'; textClass = 'text-rose-900'; }
            else { bgClass = 'bg-stone-50 border-stone-200 opacity-60'; textClass = 'text-stone-500'; }
          }
          return (
            <button key={opt.en} onClick={() => handleAnswer(opt)} disabled={showAnswer}
              className={`w-full text-left p-4 rounded-sm border transition-all duration-200 ${bgClass} ${textClass}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  <span className="text-[10px] tracking-widest text-stone-400 mr-3">{String.fromCharCode(65 + i)}</span>
                  {opt.cn}
                </span>
                {showAnswer && isCorrect && <Check size={16} className="text-emerald-600" />}
                {showAnswer && isSelected && !isCorrect && <X size={16} className="text-rose-600" />}
              </div>
            </button>
          );
        })}
      </div>
      
      {showAnswer && (
        <div className="space-y-4 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-stone-100 border-l-2 border-stone-400 p-4 rounded-sm">
            <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-2">EXAMPLE</div>
            <p className="text-stone-700 text-sm leading-relaxed mb-2 italic" style={{ fontFamily: "'EB Garamond', serif" }}>
              {currentWord.ex}
            </p>
            <p className="text-stone-500 text-xs leading-relaxed">{currentWord.ex_cn}</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={handleMaster}
              className="py-3 px-4 bg-white border border-stone-300 text-stone-700 text-sm rounded-sm hover:bg-stone-50 active:scale-[0.99] transition flex items-center justify-center gap-2">
              <BookmarkCheck size={14} />
              已掌握
            </button>
            <button onClick={generateQuestion}
              className="py-3 px-4 bg-stone-800 text-white text-sm rounded-sm hover:bg-stone-700 active:scale-[0.99] transition flex items-center justify-center gap-2">
              下一題 <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

// ============================================================
// 字庫管理頁(全新)
// ============================================================
function LibraryView({ loadedCount, totalAvailable, loadNextBatch, loadAllRemaining, batchSize }) {
  const [confirmSprint, setConfirmSprint] = useState(false);
  const remaining = totalAvailable - loadedCount;
  const progress = (loadedCount / totalAvailable) * 100;
  const allLoaded = loadedCount >= totalAvailable;
  
  return (
    <div className="pt-6">
      <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-4">字庫管理</div>
      
      <div className="bg-white border border-stone-200 rounded-sm p-5 mb-4">
        <div className="flex items-baseline justify-between mb-3">
          <span className="text-stone-700 text-sm">已載入字庫</span>
          <span className="text-stone-800 tabular-nums" style={{ fontFamily: "'EB Garamond', serif", fontSize: '20px' }}>
            {loadedCount} <span className="text-stone-400 text-sm">/ {totalAvailable}</span>
          </span>
        </div>
        <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden mb-2">
          <div className="h-full bg-stone-700 transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
        <div className="text-[10px] tracking-wider text-stone-400 text-right">{progress.toFixed(0)}% · 剩餘 {remaining} 字</div>
      </div>
      
      {!allLoaded && (
        <button onClick={loadNextBatch}
          className="w-full py-4 bg-white border border-stone-300 text-stone-800 rounded-sm hover:bg-stone-50 active:scale-[0.99] transition mb-3 group">
          <div className="flex items-center justify-center gap-2">
            <Plus size={16} strokeWidth={1.5} />
            <span className="text-sm">載入下一批 {Math.min(batchSize, remaining)} 字</span>
          </div>
          <div className="text-[10px] tracking-widest text-stone-400 mt-1">循序漸進 · 推薦平日使用</div>
        </button>
      )}
      
      {!allLoaded && (
        <div className="bg-rose-50 border border-rose-200 rounded-sm p-5 mb-4">
          <div className="flex items-start gap-3 mb-3">
            <Flame size={18} className="text-rose-600 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="flex-1">
              <div className="text-rose-900 text-sm font-medium mb-1">衝刺模式</div>
              <div className="text-rose-700 text-xs leading-relaxed">
                一鍵載入剩餘 {remaining} 字進入出題池,所有字混戰測試真實程度。建議考前 2 週使用。
              </div>
            </div>
          </div>
          
          {!confirmSprint ? (
            <button onClick={() => setConfirmSprint(true)}
              className="w-full py-2.5 bg-rose-100 text-rose-800 text-xs rounded-sm hover:bg-rose-200 active:scale-[0.99] transition tracking-wider">
              啟動衝刺模式
            </button>
          ) : (
            <div className="space-y-2">
              <div className="text-rose-700 text-xs">確定要載入剩餘 {remaining} 字?</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setConfirmSprint(false)}
                  className="py-2 bg-white border border-rose-300 text-rose-700 text-xs rounded-sm hover:bg-rose-50 transition">
                  取消
                </button>
                <button onClick={() => { loadAllRemaining(); setConfirmSprint(false); }}
                  className="py-2 bg-rose-700 text-white text-xs rounded-sm hover:bg-rose-800 transition">
                  確定全載
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      
      {allLoaded && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-5 text-center">
          <div className="text-emerald-700 text-sm mb-1">✓ 字庫已全部載入</div>
          <div className="text-emerald-600 text-xs">{totalAvailable} 字全在出題池中</div>
        </div>
      )}
      
      <div className="mt-6 bg-stone-100 border border-stone-200 rounded-sm p-4">
        <div className="text-[10px] tracking-[0.3em] text-stone-500 mb-2">使用建議</div>
        <ul className="text-xs text-stone-600 space-y-1.5 leading-relaxed">
          <li>· 第 1 個月:每週載入 1 批(50 字),建立節奏</li>
          <li>· 第 2 個月:每週載入 2 批,擴大字庫</li>
          <li>· 考前 2 週:啟動衝刺模式,全部混戰</li>
          <li>· 自訂單字:工作上遇到的字可從「新增」匯入</li>
        </ul>
      </div>
    </div>
  );
}

// ============================================================
// 已掌握名單
// ============================================================
function MasteredView({ words, saveWords }) {
  const masteredWords = words.filter(w => w.mastered);
  
  const handleRestore = (en) => {
    const newWords = words.map(w => w.en === en ? { ...w, mastered: false, weight: 1.0, streak: 0 } : w);
    saveWords(newWords);
  };
  
  if (masteredWords.length === 0) {
    return (
      <div className="pt-20 text-center">
        <div className="text-stone-300 text-6xl mb-4">空</div>
        <p className="text-stone-500 text-sm">尚無已掌握的單字</p>
        <p className="text-stone-400 text-xs mt-2">答題時點擊「已掌握」即可加入此名單</p>
      </div>
    );
  }
  
  return (
    <div className="pt-6">
      <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-4">
        已掌握 · {masteredWords.length} 字
      </div>
      <div className="space-y-2">
        {masteredWords.map(w => (
          <div key={w.en} className="bg-white border border-stone-200 rounded-sm p-3 flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-3">
                <span className="text-stone-800 text-sm" style={{ fontFamily: "'EB Garamond', serif", fontWeight: 500 }}>{w.en}</span>
                <span className="text-stone-500 text-xs truncate">{w.cn}</span>
              </div>
            </div>
            <button onClick={() => handleRestore(w.en)}
              className="ml-3 px-3 py-1.5 text-[11px] text-stone-600 border border-stone-300 rounded-sm hover:bg-stone-100 active:scale-[0.97] transition flex items-center gap-1.5 flex-shrink-0">
              <RotateCcw size={11} /> 復原
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// 新增/匯入單字(升級版)
// ============================================================
function AddView({ words, saveWords, setView, importWords }) {
  const [tab, setTab] = useState('single'); // single | batch
  const [en, setEn] = useState('');
  const [cn, setCn] = useState('');
  const [ex, setEx] = useState('');
  const [exCn, setExCn] = useState('');
  const [category, setCategory] = useState('自訂');
  const [error, setError] = useState('');
  
  const [batchText, setBatchText] = useState('');
  const [batchPreview, setBatchPreview] = useState(null);
  const [batchError, setBatchError] = useState('');
  
  const categories = useMemo(() => {
    const cats = new Set(words.map(w => w.category));
    return Array.from(cats);
  }, [words]);
  
  const handleAddSingle = () => {
    if (!en.trim() || !cn.trim()) { setError('英文和中文意思不能空白'); return; }
    if (words.some(w => w.en.toLowerCase() === en.trim().toLowerCase())) { setError('這個單字已存在'); return; }
    const newWord = initWordState({
      en: en.trim(), cn: cn.trim(),
      ex: ex.trim() || `Example: ${en.trim()}.`,
      ex_cn: exCn.trim() || '(尚無中譯)',
      category: category.trim() || '自訂',
    });
    saveWords([...words, newWord]);
    setEn(''); setCn(''); setEx(''); setExCn(''); setError('');
    setView('quiz');
  };
  
  // CSV 解析: 每行 5 個欄位用 | 分隔(因為例句可能含逗號)
  const parseBatch = () => {
    setBatchError('');
    setBatchPreview(null);
    const lines = batchText.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
    
    if (lines.length === 0) { setBatchError('沒有可解析的資料'); return; }
    
    const parsed = [];
    const errors = [];
    
    lines.forEach((line, idx) => {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length < 2) {
        errors.push(`第 ${idx + 1} 行: 格式錯誤,至少需要 英文|中文`);
        return;
      }
      const [en_, cn_, ex_, ex_cn_, cat_] = parts;
      if (!en_ || !cn_) {
        errors.push(`第 ${idx + 1} 行: 英文或中文為空`);
        return;
      }
      parsed.push({
        en: en_,
        cn: cn_,
        ex: ex_ || `Example: ${en_}.`,
        ex_cn: ex_cn_ || '(尚無中譯)',
        category: cat_ || '匯入',
      });
    });
    
    if (errors.length > 0) {
      setBatchError(errors.slice(0, 3).join('\n') + (errors.length > 3 ? `\n...還有 ${errors.length - 3} 個錯誤` : ''));
      if (parsed.length === 0) return;
    }
    
    setBatchPreview(parsed);
  };
  
  const handleConfirmBatch = async () => {
    if (!batchPreview) return;
    const count = await importWords(batchPreview);
    if (count > 0) {
      setBatchText('');
      setBatchPreview(null);
      setView('quiz');
    }
  };
  
  return (
    <div className="pt-6">
      <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-4">新增 / 匯入單字</div>
      
      {/* Tab 切換 */}
      <div className="flex gap-1 mb-4 bg-stone-100 p-1 rounded-sm">
        <button onClick={() => setTab('single')}
          className={`flex-1 py-2 text-xs tracking-wider rounded-sm transition ${tab === 'single' ? 'bg-white text-stone-800 shadow-sm' : 'text-stone-500'}`}>
          單筆新增
        </button>
        <button onClick={() => setTab('batch')}
          className={`flex-1 py-2 text-xs tracking-wider rounded-sm transition ${tab === 'batch' ? 'bg-white text-stone-800 shadow-sm' : 'text-stone-500'}`}>
          批次匯入
        </button>
      </div>
      
      {tab === 'single' && (
        <div className="space-y-4">
          <Field label="英文 *" value={en} onChange={setEn} placeholder="e.g., outstanding" mono />
          <Field label="中文意思 *" value={cn} onChange={setCn} placeholder="例如:傑出的、未付的" />
          <Field label="例句(選填)" value={ex} onChange={setEx} placeholder="e.g., She received an outstanding review." mono />
          <Field label="例句中譯(選填)" value={exCn} onChange={setExCn} placeholder="例如:她獲得了傑出的評價。" />
          
          <div>
            <label className="text-xs text-stone-500 mb-1.5 block tracking-wider">類別</label>
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} list="cat-list"
              className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-sm text-sm text-stone-800 focus:outline-none focus:border-stone-600" />
            <datalist id="cat-list">
              {categories.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          
          {error && <div className="text-rose-600 text-xs">{error}</div>}
          
          <button onClick={handleAddSingle}
            className="w-full py-3 bg-stone-800 text-white text-sm rounded-sm hover:bg-stone-700 active:scale-[0.99] transition flex items-center justify-center gap-2">
            <Plus size={14} /> 加入出題池
          </button>
        </div>
      )}
      
      {tab === 'batch' && (
        <div className="space-y-4">
          <div className="bg-stone-100 border border-stone-200 rounded-sm p-4">
            <div className="text-[10px] tracking-[0.3em] text-stone-500 mb-2">格式說明</div>
            <div className="text-xs text-stone-700 leading-relaxed mb-2">
              每行一個字,欄位用 <code className="bg-white px-1.5 py-0.5 rounded text-stone-800">|</code> 分隔:
            </div>
            <div className="bg-white p-2 rounded text-[11px] text-stone-700 font-mono leading-relaxed">
              英文|中文|例句|例句中譯|類別
            </div>
            <div className="text-[10px] text-stone-500 mt-2">最少需要前兩欄。# 開頭的行會被忽略。</div>
          </div>
          
          <div>
            <label className="text-xs text-stone-500 mb-1.5 block tracking-wider">貼上單字資料</label>
            <textarea value={batchText} onChange={(e) => setBatchText(e.target.value)}
              placeholder="address|處理、應對|We need to address the issue.|我們需要處理這個問題。|商業動詞&#10;attend|出席|All managers attend.|所有主管出席。|商業動詞"
              rows={8}
              className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-sm text-xs text-stone-800 focus:outline-none focus:border-stone-600 font-mono leading-relaxed resize-none" />
          </div>
          
          {batchError && (
            <div className="bg-rose-50 border border-rose-200 rounded-sm p-3 flex items-start gap-2">
              <AlertCircle size={14} className="text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="text-rose-700 text-xs whitespace-pre-line">{batchError}</div>
            </div>
          )}
          
          {!batchPreview ? (
            <button onClick={parseBatch} disabled={!batchText.trim()}
              className="w-full py-3 bg-stone-800 text-white text-sm rounded-sm hover:bg-stone-700 active:scale-[0.99] disabled:bg-stone-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2">
              <Upload size={14} /> 預覽解析
            </button>
          ) : (
            <div className="space-y-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-3">
                <div className="text-emerald-800 text-xs mb-2 tracking-wider">✓ 解析成功 · {batchPreview.length} 個單字</div>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {batchPreview.slice(0, 5).map((w, i) => (
                    <div key={i} className="text-xs text-stone-700 flex gap-2">
                      <span className="font-mono text-stone-800">{w.en}</span>
                      <span className="text-stone-500">·</span>
                      <span className="truncate">{w.cn}</span>
                    </div>
                  ))}
                  {batchPreview.length > 5 && (
                    <div className="text-[10px] text-stone-500">...還有 {batchPreview.length - 5} 個字</div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => { setBatchPreview(null); setBatchError(''); }}
                  className="py-2.5 bg-white border border-stone-300 text-stone-700 text-sm rounded-sm hover:bg-stone-50 transition">
                  重新編輯
                </button>
                <button onClick={handleConfirmBatch}
                  className="py-2.5 bg-stone-800 text-white text-sm rounded-sm hover:bg-stone-700 transition">
                  確定匯入
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, mono }) {
  return (
    <div>
      <label className="text-xs text-stone-500 mb-1.5 block tracking-wider">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-sm text-sm text-stone-800 focus:outline-none focus:border-stone-600"
        style={mono ? { fontFamily: "'EB Garamond', serif" } : {}} />
    </div>
  );
}

// ============================================================
// 統計
// ============================================================
function StatsView({ words, stats }) {
  const total = words.length;
  const mastered = words.filter(w => w.mastered).length;
  const active = total - mastered;
  const accuracy = stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;
  
  const mostWrong = [...words]
    .filter(w => w.wrong > 0 && !w.mastered)
    .sort((a, b) => b.wrong - a.wrong).slice(0, 5);
  
  const byCategory = {};
  words.forEach(w => {
    if (!byCategory[w.category]) byCategory[w.category] = { total: 0, mastered: 0 };
    byCategory[w.category].total++;
    if (w.mastered) byCategory[w.category].mastered++;
  });
  
  return (
    <div className="pt-6 space-y-6">
      <div>
        <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-3">學習統計</div>
        <div className="grid grid-cols-2 gap-2.5">
          <StatCard label="累計答題" value={stats.totalAnswered} />
          <StatCard label="正確率" value={`${accuracy}%`} highlight={accuracy >= 70} />
          <StatCard label="出題池" value={active} />
          <StatCard label="已掌握" value={mastered} />
        </div>
      </div>
      
      {mostWrong.length > 0 && (
        <div>
          <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-3">最常錯的字</div>
          <div className="space-y-1.5">
            {mostWrong.map(w => (
              <div key={w.en} className="bg-white border border-stone-200 rounded-sm p-3 flex items-center justify-between">
                <div>
                  <div className="text-stone-800 text-sm" style={{ fontFamily: "'EB Garamond', serif" }}>{w.en}</div>
                  <div className="text-stone-500 text-xs">{w.cn}</div>
                </div>
                <div className="text-right">
                  <div className="text-rose-600 text-sm tabular-nums">{w.wrong}</div>
                  <div className="text-[10px] tracking-wider text-stone-400">錯</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div>
        <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-3">類別進度</div>
        <div className="space-y-2">
          {Object.entries(byCategory).map(([cat, data]) => {
            const pct = Math.round((data.mastered / data.total) * 100);
            return (
              <div key={cat} className="bg-white border border-stone-200 rounded-sm p-3">
                <div className="flex items-center justify-between mb-1.5 text-xs">
                  <span className="text-stone-700">{cat}</span>
                  <span className="text-stone-500 tabular-nums">{data.mastered} / {data.total}</span>
                </div>
                <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
                  <div className="h-full bg-stone-700 transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div className={`bg-white border rounded-sm p-4 ${highlight ? 'border-emerald-300' : 'border-stone-200'}`}>
      <div className="text-[10px] tracking-[0.3em] text-stone-400 mb-1">{label}</div>
      <div className={`text-2xl tabular-nums ${highlight ? 'text-emerald-700' : 'text-stone-800'}`} style={{ fontFamily: "'EB Garamond', serif" }}>
        {value}
      </div>
    </div>
  );
}

// ============================================================
// 底部導覽
// ============================================================
function BottomNav({ view, setView }) {
  const items = [
    { id: 'quiz', icon: Sparkles, label: '出題' },
    { id: 'library', icon: Library, label: '字庫' },
    { id: 'mastered', icon: BookmarkCheck, label: '已掌握' },
    { id: 'add', icon: Plus, label: '新增' },
    { id: 'stats', icon: Award, label: '統計' },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {items.map(item => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button key={item.id} onClick={() => setView(item.id)}
              className={`py-3 flex flex-col items-center gap-1 transition relative ${active ? 'text-stone-800' : 'text-stone-400 hover:text-stone-600'}`}>
              <Icon size={18} strokeWidth={1.5} />
              <span className="text-[10px] tracking-wider">{item.label}</span>
              {active && <div className="absolute top-0 w-8 h-0.5 bg-stone-800" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
