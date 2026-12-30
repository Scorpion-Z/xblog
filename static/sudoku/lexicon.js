// One row per source phrase. # captures a value and $1, $2… preserve its position.
export default `行|row|行
列|column|列
宫|box|ブロック
先数空格，再找缺少的数。|Count the blanks, then find the missing digit.|空きマスを数え、足りない数字を探します。
合并行、列、宫的限制，逐一排除。|Combine the row, column and box restrictions to eliminate candidates.|行・列・ブロックを合わせて候補を絞ります。
换个角度，找一个数字能放在哪里。|Choose a digit and look for its only possible position.|数字を一つ選び、入る場所を探します。
宫内候选只在一条线上，排除这条线在宫外的同数。|When a candidate in a box lies on one line, remove it elsewhere on that line.|ブロック内の候補が一列に並ぶと、同じ列のブロック外からその候補を消せます。
一条线的候选都在同一宫，排除宫内其余位置的同数。|When a line confines a digit to one box, eliminate it elsewhere in that box.|行や列の候補が一つのブロックに限られれば、ブロック内の他のマスから消せます。
两个格子独占两个数字，其他格子不能再用它们。|Two cells reserve two digits. Remove both digits from their peers in the same unit.|2マスが2数字を独占します。同じ範囲の他のマスから両方を消しましょう。
三个格子合计只有三个候选，它们必须占满这三个数。|Three cells sharing just three candidates reserve all three digits.|3マスの候補が合わせて3種類なら、その3マスがすべて独占します。
两条平行线上的候选正好对齐，锁定两条交叉线。|Two parallel lines have aligned candidate pairs, locking both crossing lines.|平行な2本の線で候補の位置がそろうと、交差する2本の線で位置を限定できます。
从中心格的两种选择，找出两翼必有的数字。|Test both pivot digits. Which digit must appear on at least one wing?|中心の2候補を比べ、どちらかの翼に必ず入る数字を探します。
在临时棋盘做假设，沿必然步骤推到矛盾。|Test an assumption on a copy and follow forced moves until a contradiction appears.|仮の盤面で数字を仮定し、確定手を進めて矛盾を探します。
#必须放一个 #，无论放在哪个金格，都会占用#的 #。|$1 needs a $2. Whichever gold cell holds it also uses the $4 in $3.|$1には$2が必要です。どの金色のマスに入れても、$3の$4が決まります。
看#。候选 # 各有两个位置，四个金格是否正好组成矩形？|Look at $1. Each has two spots for $2. Do the four gold cells form a rectangle?|$1では$2の候補がそれぞれ2マス。金色の4マスは長方形になりますか？
选任意一个角放 #，另一条线只能选对角。因此#都要用掉一个 #。|Put $1 in either corner. The other line needs the opposite corner. So $2 each contain a $3.|どちらの角に$1を入れても、もう一方は対角に決まります。$2にはそれぞれ$3が入ります。
按#，金格排除 #。|By $1, eliminate $2 from the gold cells.|$1により金色のマスから$2を除外します。
在假设下，#只有金格能放 #。|Under this assumption, only the gold cell in $1 can hold $2.|この仮定では$1の金色のマスにしか$2が入りません。
矛盾出现了。红框中的#没有位置放 #，最初的假设无法成立。|Contradiction! The outlined $1 has no place for $2. Reject the assumption.|矛盾です。赤枠の$1に$2を入れる場所がないため、仮定は誤りです。
还要结合前面已证明的排除。金格中 # 已被排除，别把它们算回去。|Earlier deductions removed $1 from the gold cell. Keep those candidates crossed out.|前の推理で金色のマスから$1を消しました。候補に戻さないでください。
金格已通过之前的技巧排除了 #，即使没有同数直接挡住，也要跳过。|Earlier deductions excluded $1 from the gold cells. Skip them even without a visible blocker.|前の推理で金色のマスから$1が除外済みです。同じ数字が直接見えなくても飛ばします。
你的标记与行、列、宫的检查结果一致。|Your notes agree with the row, column and box checks.|メモは行・列・ブロックの確認結果と一致します。
按行、列、宫重新核对，不能只凭笔记排除数字。|Check the row, column and box again. Notes alone do not justify an elimination.|メモだけで判断せず、行・列・ブロックで候補を再確認します。
#还可填 #。|$1 still allows $2.|$1にはまだ$2が入ります。
#的三个空格合起来只有 #。三个数占满三格，单看这里还分不出各自的位置。|The three blanks in $1 share just $2. They reserve those digits, but we still need to determine the order.|$1の空き3マスの候補は$2だけです。数字は決まりますが、順番はまだ分かりません。
用「唯一位置」检查#。数字 # 必须在这里出现一次，哪些空格已被其他区域的同数挡住？|Find a hidden single in $1. It must contain one $2. Which blanks are blocked by other copies?|$1で隠れシングルを探します。$2は必ず一つ入ります。他の同じ数字でどこが消えますか？
它与红框同在#|It shares $1 with the red cells|赤枠と同じ$1にあります
它与每个红框同行、同列或同宫|It shares a row, column or box with each red cell|各赤枠と同じ行・列・ブロックのいずれかにあります
看#的 #。#，所以红框里不能再放 #。|Look at $2 in $1. $3, so none of them can hold $4.|$1の$2を見ます。$3。したがって赤枠に$4は入りません。
现在回看#。请点出数字 # 唯一能放的空格。|Return to $1. Tap the only blank that can hold $2.|$1に戻り、$2が入る唯一の空きマスをタップします。
金格还受#限制。先找#中数字 # 的唯一位置，看看它能否排除金格的一个候选。|The gold cell also belongs to $1. Locate the only $3 in $2 and check what it rules out in the gold cell.|金色のマスには$1の制約もあります。$2で$3が入る唯一の場所を探し、金色の候補を絞ります。
绿格只剩一种可能。|The green cell has just one candidate.|緑のマスには候補が一つだけです。
共同候选是 #。|The shared candidate is $1.|共通の候補は$1です。
两个格子的候选有重合。|The two cells share candidates.|2マスに共通の候補があります。
沿#看#的绿格。#先确定绿格，就能缩小金格的范围。|Follow $1 to the green cell at $2. $3 Solve it first to narrow the gold cell.|$1に沿って$2の緑のマスを見ます。$3先に緑を決めると金色の候補を絞れます。
绿色格子构成「#」，会影响金格。接下来检查这组候选的限制。|The green cells form a $1 affecting the gold cell. Check what this pattern rules out.|緑のマスは$1を形成します。金色のマスに対する制約を調べます。
暂未找到直达该格的短推理。先用「#」推进当前盘面，再回来看这里。|There is no short path to this cell yet. Use $1 elsewhere and come back to it.|このマスに直結する短い手順はまだありません。まず$1で他の場所を進めてから戻ります。
#原有 # 两个候选。刚填的绿格与它同在#，现在可以划掉 #。|$1 had two candidates, $2. The new green digit shares $3 with it, so remove $4.|$1の候補は$2でした。緑のマスと同じ$3なので$4を消せます。
回到你最初选的格子。|Return to the cell you picked.|最初に選んだマスに戻ります。
排除 # 后，金格只剩一种可能。请自己用数字键填入。|After removing $1, only one digit remains. Enter it in the gold cell.|$1を除くと候補は一つ。金色のマスに入力してください。
先看#。候选 # 的 # 个位置都在#内，能限制两个区域重叠处以外的格子。|Start with $1. All $3 spots for $2 lie in $4. Look outside the intersection for eliminations.|$1で$2の候補$3マスはすべて$4内です。共通部分の外で消せる候補を探します。
先看#。这里有 # 个格子合起来只有 # 种候选，它们会占满这些数字。找出这组格子就能做排除。|In $1, $2 cells have only $3 distinct candidates in total. Find these cells to reserve their digits.|$1の$2マスの候補は合わせて$3種類だけです。この組を探し、他のマスからその候補を消します。
先看#。数字 # 在两条线上各有两个落点，位置正好对齐，可以利用矩形排除其他候选。|Check $1. The two spots for $2 on each line align. Use this rectangle to eliminate other candidates.|$1を見ます。$2の候補が各線で2か所ずつそろいます。この長方形を使って他の候補を消します。
先看#。它只有两个候选，分别与两侧的格子共享一个。比较两种选择，看它们会迫使哪一翼取同一个数。|Start at $1. Each of its two candidates is shared with a different wing. Which digit is forced in one wing or the other?|$1の2候補はそれぞれ別の翼と共有されています。どちらかの翼に必ず入る数字は何ですか？
先看#。常用排除法暂时没有进展，这格只有两种可能。用临时棋盘检验假设，找出矛盾。|Try $1. Simpler eliminations have stalled. Test its two candidates on a copy and look for a contradiction.|$1に注目します。基本の除外では進まないので、2候補を仮の盤面で試して矛盾を探します。
别忘了之前的「#」。绿色格子限制了金格，还能排除 #。|Remember the earlier $1. The green cells also rule out $2 in the gold cell.|前の$1を思い出しましょう。緑のマスの制約で金色のマスから$2も消せます。
根据已验证的「#」，红框也不能放 #。|The verified $1 also rules out $2 in the red cells.|確定した$1により赤枠からも$2を消せます。
题|puzzles|問
已到复习时间|Review due|復習日です
距应用|Points to Applied|応用まで
分|pts|ポイント
距独立|Points to Solo|自力まで
距掌握|Points to mastery|習得まで
# 天后复习|Review in $1 days|$1日後に復習
未练习|Not practiced|未練習
需要巩固|Needs review|要復習
再连续答对|More consecutive wins needed|連続正解が必要
从基础开始|Start with the basics|基本から開始
保持熟练|Stay sharp|習熟維持
继续进阶|Keep advancing|次に進む
#只缺一个数字。请填入金格。|$1 is missing one digit. Fill the gold cell.|$1に数字が一つ足りません。金色のマスに入力してください。
结合金格所在的行、列和宫，用数字键填入唯一候选。|Combine row, column and box constraints. Enter the only remaining digit.|行・列・ブロックを合わせて、唯一残る数字を入力します。
请在#中找出数字 # 唯一能放的位置。|Find the only cell in $1 that can hold $2.|$1で$2が入る唯一の場所を見つけます。
金格有两个候选。分别假设、推演，按数字键选出会导致矛盾的候选。需要演示可以点「看讲解」。|Test each of the two gold-cell candidates. Select the one that leads to a contradiction. Choose Explain for a demonstration.|金色の2候補をそれぞれ試し、矛盾する候補を選びます。「解説」で手順を確認できます。
根据金格的关系，逐个点出金格以外可以排除候选 # 的所有位置。|Using the gold pattern, tap every cell outside it where $1 can be eliminated.|金色のマスを根拠に、外側で$1を消せる場所をすべてタップします。
金格是中心，两翼为绿色。无论中心取哪个数，两翼至少有一个会取哪个数字？用数字键作答。|The gold pivot affects the green wings. Which digit must appear in at least one wing regardless of the pivot?|金色は中心、緑は翼です。中心がどちらでも片翼に必ず入る数字は？
在#找出仅由 # 组成的#，点选全部 # 格。|In $1, find the $3 made only of $2. Tap all $4 cells.|$1で$2だけからなる$3を探し、$4マスすべてを選びます。
在#中找到所有包含候选 # 的空格，点出构成#的 # 个位置。|In $1, inspect the spots for $2. Select the $4 cells forming the $3.|$1で$2を含む空きマスを調べ、$3を形成する$4マスを選びます。
基础|Basics|基本
重试通过|Solved on retry|再挑戦で正解
独立操作|Independent|自力操作
教学中完成|Guided|解説中に完了
提示后操作|After a hint|ヒント使用後
参考解法|Suggested solution|参考解法
未归类|Unclassified|未分類
在 # 排除了候选 #。|Removed $2 from $1.|$1から候補$2を除外しました。
# 填入了 #。|Entered $2 in $1.|$1に$2を入れました。
这是操作前的候选。当前记录不足以确认具体推理，可对照行、列和宫自行检查。|Candidates before the move. There is not enough evidence to identify the method. Check the row, column and box.|操作前の候補です。手法を特定する記録が不足しているため、行・列・ブロックを確認してください。
此前看过「#」提示。下面按实际操作时的盘面回看。|You saw a $1 hint earlier. Review the board as it was when you moved.|先に$1のヒントを見ました。実際に操作した時点の盤面を振り返ります。
排除|Eliminate|除外
格|cells|マス
无法还原已验证步骤|Could not replay this verified step|検証済み手順を再現できません
这是操作前的候选。该步符合唯一解，但无法用现有的单步技巧说明，因此不计入技巧掌握。|These are the earlier candidates. The move fits the unique solution, but no supported single technique explains it. It does not count toward mastery.|操作前の候補です。唯一解と一致しますが、対応する単一手法では説明できないため習得には加算しません。
# 排除候选 #。|Remove $2 from $1.|$1から候補$2を除外します。
# 填入 #。|Enter $2 in $1.|$1に$2を入れます。
这一步也可用#解释，复盘只统计一次。|Another explanation is $1. This move counts only once.|$1でも説明できます。集計は1回のみです。
# 可以排除候选 #。|You can eliminate $2 from $1.|$1から候補$2を消せます。
# 可以填入 #。|You can enter $2 in $1.|$1に$2を入れられます。
仅原题|Original only|元の問題のみ
待混合检验|Mixed check due|混合テスト待ち
待复习|Review due|要復習
# 分钟后|In $1 minutes|$1分後
# 小时后|In $1 hours|$1時間後
# 天后|In $1 days|$1日後
10 分钟后再试|Try again in 10 minutes|10分後に再挑戦
自主加练，不改变复习进度|Extra practice does not change review progress|追加練習は復習進度に影響しません
专项已通过，请到混合训练中自主找出突破口|Drill passed. Find the move unaided in mixed practice.|集中練習合格。混合練習で自力で見つけましょう
独立检验已通过 1/2，再独立完成一道新题|Solo check 1/2. Solve one more new puzzle on your own.|自力テスト1/2。新しい問題をもう1問自力で解きましょう
请找出原步骤从金格中共同排除的一个候选数，用数字键作答。|Enter one candidate the original move removed from all gold cells.|元の手順で金色の全マスから消した共通候補を一つ入力してください。
请独立推理，金格应该填入哪个数字？|Work it out on your own. What belongs in the gold cell?|金色のマスに何が入るか自力で考えましょう。
主对角线|main diagonal|主対角線
副对角线|other diagonal|副対角線
先列出金格在行、列、宫内的候选，再检查经过它的长对角线。|List row, column and box candidates first, then check the diagonal through the gold cell.|金色のマスの行・列・ブロックの候補を出してから対角線を確認します。
普通候选为 #。对角线上已有 #，划掉这些数后只剩一种选择。|Ordinary candidates are $1. The diagonal contains $2. Remove them to leave one choice.|通常の候補は$1。対角線にある$2を消すと一つだけ残ります。
剩余和为 #。|Remaining sum: $1.|残りの合計は$1です。
从总和减去已填数即可。|Subtract the filled digits from the total.|合計から記入済みの数字を引きます。
可行组合有 #。金格候选 #。同笼其余空格的候选为 #，试着分配这些数字。|Possible combinations include $1. The gold cell allows $2. The other blanks allow $3. Try assigning the digits.|組み合わせは$1。金色の候補は$2、同じ枠の他の候補は$3です。数字を割り当てましょう。
等|etc.|など
金格在第 # 位，范围 # 至 #。原候选 #。按顺序核对各格候选 #，保留严格递增的排列。|The gold cell is number $1. Its range is $2 to $3, and its original candidates are $4. Follow $5 in order, keeping only strictly increasing sequences.|金色は$1番目で範囲は$2〜$3。元の候補は$4です。$5を順に調べ、単調増加する並びだけを残します。
#合计 45。先把#笼的标注加起来。|$1 totals 45. Add the labels of the cages $2.|$1の合計は45。$2枠の合計を足します。
所有接触它的|touching it|領域に接するすべての
完全在里面的|entirely inside it|領域に完全に含まれる
笼和合计 #。#部分为 #，再减去这部分已填的 #。|The cages total $1. The $2 sum is $3. Subtract $4 already filled there.|枠の合計は$1。$2部分は$3です。そこから記入済みの$4を引きます。
区域外多出的|outside|領域外の
区域内剩下的|remaining inside|領域内の残り
在#中，检查每个空格能否容纳同一个缺数。|Check each blank in $1 for the same missing digit.|$1で一つの不足数字に注目し、入る空きマスを調べます。
追踪数字 #，排除同行、列、宫已有该数的位置。|Track $1. Exclude positions blocked by its row, column or box.|$1に注目し、同じ行・列・ブロックにある位置を除外します。
再按#排除 #。|Use $1 to also exclude $2.|さらに$1により$2を除外します。
只有一格可以放。|Only one cell remains.|入る場所は一つです。
笼和与不重复限制|cage sums and distinct digits|枠の合計と重複禁止
从球泡到尖端的递增顺序|the increasing order from bulb to tip|球から先端への昇順
对角线不重复规则|the diagonal rule|対角線の重複禁止
检查金格所在的行、列和宫。|Check the row, column and box of the gold cell.|金色のマスの行・列・ブロックを確認します。
三处合起来已经出现 #。缺少哪个数？|Together they contain $1. Which digit is missing?|合わせて$1が入っています。足りない数字は？
无效题型|Invalid puzzle type|無効な問題形式
推理校验失败|Deduction check failed|推理を確認できません
未生成符合难度的题，请重试|No puzzle at this level. Try again.|この難易度の問題を生成できません。再試行してください
无效技巧|Invalid technique|無効な手法
暂时没有匹配的例题，请重试。|No suitable example found. Please try again.|例題が見つかりません。再試行してください。
存储空间不足|Storage full|保存容量が不足しています
数字|Digit|数字
候选|Candidates|候補
填写|Fill|入力
误填|Incorrect entry|誤入力
本次尝试未写入棋盘。|The board was not changed.|盤面は変更していません。
回到此前的局面。|Return to the previous position.|前の盤面に戻ります。
因此|Therefore|したがって
可填|can take|入力可能
填|enter|入力
此处没有识别到直接推理依据。|No direct deduction was identified here.|直接の推理は特定できません。
金格|gold cell|金色のマス
这个区域的空格|blanks in this area|この範囲の空きマス
一次通过 / 重试 / 提示|First try / Retry / Hint|一発正解／再挑戦／ヒント
已撤销|Undone|取消済み
先点「定位分析」，或在棋盘上选出你找到的位置。|Choose Analyze or select the cell you found.|「分析」を押すか、見つけたマスを選びます。
请先点选例题目标|Select the example cell first|例題のマスを選択してください
这个数会在后续推理中产生矛盾，请换个思路。|This leads to a contradiction later. Try a different approach.|後で矛盾が生じます。別の方法を試しましょう。
这个数与已知条件冲突，请检查行、列、宫和变体规则。|This conflicts with the clues. Check the row, column, box and variant rules.|条件に反します。行・列・ブロックと変則ルールを確認してください。
恢复填数|Restore digit|数字を復元
擦除数字|Erase digit|数字を消す
爬塔|Tower|塔
整盘|Full board|全盤
逐个对照 1 到 9，用相交的另一列或行复核。|Check 1–9 in turn and verify against the crossing line.|1〜9を順に確認し、交差する行や列で確かめます。
先写出本宫缺数，再划掉同行、同列已经出现的数。|List the missing digits in this box, then cross out those in the row and column.|ブロックの不足数字を書き、同じ行と列にある数字を消します。
只追踪一个数字，划掉相邻宫中同数占据的行列。|Follow one digit. Cross out lines occupied by it in neighboring boxes.|一つの数字を追い、隣のブロックで使われた行と列を除きます。
先框住宫，再顺着候选所在的行或列向宫外看。|Start inside the box. Follow the line of candidates beyond it.|ブロック内の候補が並ぶ行や列を外までたどります。
先沿整行或整列扫描，再回到候选集中的宫内。|Scan the whole line, then return to the box containing all candidates.|行か列を端まで確認し、候補が集中するブロックに戻ります。
确认两格都只剩同样两个候选，再检查它们共同所属的区域。|Check that both cells have the same two candidates and no others. Look at their shared unit.|2マスの候補が同じ2数字だけか確認し、共通の範囲を調べます。
三格不必完全相同。把候选合并，检查是否恰好三种。|The three cells may differ. Do their candidates form a set of exactly three digits?|3マスの候補は同じでなくても構いません。合わせてちょうど3種類ですか？
固定一个候选，寻找仅出现两次且列号相同的两行。也可以行列互换。|Track one digit in two rows. It must have exactly two positions in each, in the same columns. Try swapping rows and columns.|一つの数字の候補が同じ2列だけにある2行を探します。行と列を入れ替えても成立します。
检查两翼是否各与中心共享一个不同候选。只排除同时能看见两翼的格子。|Each wing must share a different candidate with the pivot. Eliminate only where both wings are visible.|両翼と中心が別々の候補を共有するか確認します。両翼が見えるマスだけから消します。
只在假设盘上推进。某格没有候选或某个数字在区域内无处可放，才能否定假设。|Work on the trial board. Reject an assumption only if a cell has no candidates or a unit has nowhere for a digit.|仮定盤で進めます。候補がないマスか、数字の置き場がない範囲が出た時だけ仮定を否定できます。
再练一题|Another puzzle|もう1問
建议补强「#」。最近 # 题有 # 题依赖讲解或重试。#|Focus on $1. You needed help or retries on $3 of your last $2 puzzles. $4|「$1」を強化しましょう。直近$2問のうち$3問で解説や再挑戦が必要でした。$4
跟练后尝试减少高亮，在新题上独立完成一次推理。|Reduce highlighting after guided practice and solve a new step alone.|ガイド後は強調を減らし、新しい問題で自力で解いてみましょう。
你已经能在专项题中独立推理。接下来试试不显示技巧名称的全盘盲测。|You can solve focused drills alone. Try a full board without technique names.|個別練習は自力で解けています。技法名を伏せた全盤テストに進みましょう。
十项技巧均已通过跨日验证，按复习日回到新棋盘保持手感。|All ten techniques verified on different days. Keep practicing on fresh boards when reviews are due.|全10技法を複数日にわたって確認できました。復習日に新しい盤面で練習しましょう。
按复习日回到新棋盘。跨天独立发现同一技巧，才能验证长期掌握。|Return on review days. Spot the same technique on different days to demonstrate lasting mastery.|復習日には新しい盤面で挑戦しましょう。別の日にも自力で同じ技法を発見すると定着を確認できます。
已到复习日。|Review due.|復習日です。
你的专项重点。|Your focus.|重点項目です。
优先巩固薄弱项。|Work on weak spots first.|苦手な技法を優先します。
#今日计划|$1Today’s plan|$1今日の計画
#技巧评估|$1Skill assessment|$1技法評価
#调整计划|$1Edit plan|$1計画を編集
#近七天训练|$1Last 7 days|$1過去7日間
按北京时间统计。技巧练习、错题新题、无尽之塔和新版整盘混合训练中可核验的技巧进入评估。同一棋盘每种技巧只取首次有效记录，整盘同技巧有提示或重试时从严计算，每局只计一道。盲测直接看讲解只影响评估。|Dates use UTC+8. We assess verified steps in drills, new review puzzles, the tower and full mixed games. Each technique counts once per board, using the first valid attempt. Any hint or retry in a full game affects the rating, and the game counts as one puzzle. Viewing a blind test solution only affects assessment.|北京時間で集計します。技法練習、復習の新問、塔、全盤混合の検証済み手順が対象です。同じ盤面では技法ごとに最初の有効記録を採用します。全盤では同じ技法のヒントや再挑戦も考慮し、1局を1問とします。ブラインドで解説を見るだけなら評価のみ変わります。
跟练、应用、独立、盲测逐步减少引导。自最近一次提示或错误后，至少三次独立通过且在至少两天盲测成功才算掌握。复习间隔按表现调整为 1、3、7 或 14 天。|Guidance fades across four stages. After a hint or error, master a technique with three independent successes including blind passes on two different days. Reviews follow in 1, 3, 7 or 14 days.|4段階でガイドを減らします。直近のヒントやミス以降、自力で3回以上成功し、別々の2日にブラインドで合格すると習得です。復習間隔は1・3・7・14日です。
通过操作识别可验证的推理，可能存在其他解法。只填对数字的普通闯关不推断技巧。专项积分与本页评估分别计算。|We infer verifiable steps from your moves. Other solutions may exist. Ordinary correct entries alone do not identify a technique. Drill points are separate.|操作から検証できる解法を推定します。他の解法もあります。通常の正解だけでは技法を判定しません。個別得点は別計算です。
已更新能力评估。|Assessment updated.|評価を更新しました。
本次暂无有效结果。未完成、待审核或同步中断的练习不计入计划。|No valid result. Unfinished, unverified or unsynced drills do not count.|有効な結果がありません。未完了・審査中・同期中断の練習は対象外です。
今日目标已达成|Daily goal met|今日の目標達成
全盘寻突破|Find a move|突破口を探す
观察全盘，自选位置填数或排除候选。提交后再揭晓推理依据。|Place a digit or eliminate a candidate anywhere. See the reasoning after submitting.|盤面から自分で入力や候補削除を選びます。提出後に根拠を確認しましょう。
追加练习|Extra practice|追加練習
全盘盲测|Blind board|全盤ブラインド
一次通过 # 题|First try · $1|一発正解 $1問
提示或重试 # 题|Help or retry · $1|ヒント・再挑戦 $1問
今天可以休息了，追加练习自选。|Done for today. Extra practice is optional.|今日はここまでです。追加練習は自由です。
独立通过 # 次（含盲测 # 次）|Independent · $1 (blind · $2)|自力 $1回（ブラインド $2回）
提示 # 次|Hints · $1|ヒント $1回
重试 # 次|Retries · $1|再挑戦 $1回
复习日 #|Review · $1|復習日 $1
没有有效样本。可以从跟练开始，也可以先独立测级。|No samples yet. Start guided practice or test yourself.|記録がありません。ガイド練習か実力テストから始めましょう。
现在复习|Review now|今すぐ復習
计划已保存，今日进度已保留。|Plan saved. Today’s progress kept.|計画を保存しました。今日の進捗は維持されます。
登录后可保存个人学习计划。|Sign in to save a personal plan.|ログインして計画を保存できます。
学习计划参数有误|Invalid plan settings|学習設定が無効です
跨日验证|Verified across days|複数日で確認済み
待盲测|Blind test due|ブラインド待ち
学习中|Learning|学習中
上次选错了构成组合的位置。先核对所有候选，再找组合。|Last time you chose the wrong group. Check every candidate first.|前回は組み合わせの位置が違いました。全候補を確認しましょう。
上次排除了错误的位置。保留推理依据，只排除受影响的格子。|Last time you removed the wrong position. Keep the evidence and eliminate only affected cells.|前回は削除場所が違いました。根拠を残し、影響するマスだけを除きます。
上次没有找对两翼的共同数。分别假设中心的两个候选，再比较结果。|Compare both pivot choices to find the digit shared by the wings.|中心の2候補を仮定し、両翼の共通数字を確認しましょう。
上次假设有误。沿每种假设推演，直到出现矛盾。|Check each assumption until a contradiction appears.|各仮定を矛盾が出るまで検証しましょう。
上次定位有误。固定数字，逐个排查它在区域内的落点。|Last time the position was off. Check one digit in every possible spot.|前回は位置が違いました。一つの数字の置き場を順に調べます。
上次查看了讲解。|You viewed the explanation last time.|前回は解説を見ました。
上次经过重试才完成。|You needed a retry last time.|前回は再挑戦しました。
换一道新题，重新走一遍推理。|Repeat the reasoning on a fresh puzzle.|新しい問題で推理を繰り返しましょう。
近期多次需要帮助。再做一道同级新题，一次通过后进阶。|You needed help several times. Pass a new puzzle at this level on the first try to advance.|最近は何度か助けが必要でした。同じ段階の新問に一度で正解すると進級します。
试试在没有技巧名称和目标高亮的棋盘上寻找突破口。|Find a move without technique names or target highlights.|技法名やマスの強調なしで突破口を探しましょう。
上次一次通过，这次减少引导，检验能否迁移到新题。|You passed on the first try. Apply it to a new puzzle with less guidance.|前回は一発正解でした。ガイドを減らして新問で試しましょう。
水滴|Drop|しずく
青叶|Leaf|若葉
蜜糖|Honey|はちみつ
莓果|Berry|ベリー
星光|Star|星
寒冰|Ice|氷
火焰|Flame|炎
幽灵|Ghost|ゴースト
暗影|Shadow|影
皇冠|Crown|王冠
湖水青|Lake|湖水
蜂蜜金|Honey|蜂蜜
极光绿|Aurora green|若草
蔷薇红|Rose|バラ
天空蓝|Sky|空色
薄荷绿|Mint|ミント
落日橙|Sunset|夕焼け
樱花粉|Sakura|桜色
星云紫|Nebula|星雲
积分|Points|ポイント
星币|Stars|スター
计奖连接不可用，本局可继续练习|Rewards offline. You can keep practicing.|報酬に接続できません。練習は続けられます。
计奖同步中断，请刷新核对进度|Reward sync interrupted. Refresh to check progress.|報酬同期が中断しました。更新して進捗を確認してください。
存档不可用，请检查浏览器存储权限|Save unavailable. Check browser storage permissions.|保存できません。ブラウザーの保存権限を確認してください。
请选择要连续标记的数字|Choose a digit for repeated notes|連続メモの数字を選んでください
先选一个辅助标记数字|Choose a note digit first|先にメモの数字を選んでください
只能标记空格|Notes require empty cells|空きマスだけにメモできます
同行、同列或同宫已有|Already in this row, column or box|同じ行・列・ブロックにあります
多选只标记空格，点「填数」退出|Select empty cells only. Tap Fill to exit.|空きマスのみ選べます。入力で終了します。
用最后一格和唯一候选数就能完成。|Use last cells and naked singles.|最後のマスと裸のシングルで解けます。
需要观察同一个数字在区域中的唯一位置。|Look for the only spot for a digit within a unit.|範囲内で一つの数字が入る唯一の場所を探します。
尝试区块排除、显性数对或三数组。|Try locked candidates, naked pairs or triples.|ロック候補、ペア、トリプルを試しましょう。
组合使用多种技巧，包括 X-Wing 或 XY-Wing。|Combine techniques including X-Wing or XY-Wing.|X-WingやXY-Wingなどを組み合わせます。
至少三类排除技巧，包含翼形技巧，部分题需反证。|At least three elimination techniques including wings. Some puzzles need contradiction.|ウイングを含む3種類以上の削除技法を使い、背理法が必要な問題もあります。
未开始|Not started|未開始
步排除|eliminations|回の候補削除
返回远征|Back to quest|遠征に戻る
随机新题|New random puzzle|ランダム新問
随机续玩|Resume random|ランダム再開
随机重玩|Replay random|ランダム再挑戦
史莱姆|Slime|スライム
改候选|Edit candidates|候補編集
数字键排除或恢复自动候选 (N)|Use digits to remove or restore auto candidates (N)|数字で自動候補を削除・復元 (N)
数字键添加或移除手写标记 (N)|Use digits to toggle notes (N)|数字でメモを追加・削除 (N)
空白|Empty|空き
题目|Given|初期数字
手写标记|Notes|手書きメモ
结束连标|End repeat|連続終了
连续标记|Repeat notes|連続メモ
请选择空格|Choose an empty cell|空きマスを選択
行、列或宫内已有|Already in this row, column or box|同じ行・列・ブロックにあります
取消标记|Remove note|メモ削除
连标数字|Repeat digit|連続数字
已标记|Marked|記入済み
不可标记|Unavailable|記入不可
先选中要标记的空格|Select an empty cell for notes|メモする空きマスを選んでください
没有可擦除的笔记|No notes to erase|消せるメモがありません
请选择空格或自己填写的数字|Select a blank or your own entry|空きマスか入力した数字を選んでください
数字有误，计时 +10 秒|Incorrect · +10 seconds|不正解・10秒加算
获得「#印章」|Earned the $1 seal|$1の印章を獲得
五境远征完成|Five realms conquered|全5地域クリア
同难度下一题|Next at this difficulty|同じ難易度で次へ
自由选题|Select puzzle|問題選択
查看远征地图|Quest map|遠征マップ
挑战下一关|Next level|次のステージ
挑战成功！|Challenge cleared!|挑戦成功！
远征完成！|Quest complete!|遠征完了！
击败了|Defeated|撃破
史莱姆！|Slime!|スライム！
用时 #|Time $1|時間 $1
错误 #|Errors $1|ミス $1
提示 #|Hints $1|ヒント $1
最佳纪录 #|Best $1|ベスト $1
首通奖励 +|First clear +|初回 +
金币|coins|コイン
再玩一次|Play again|もう一度
整盘混合|Full mixed|全盤混合
远征第|Quest level |遠征ステージ
关|level|ステージ
收录|Saved|収録
整盘混合训练|Full mixed training|全盤混合練習
混合训练|Mixed training|混合練習
自主找突破口|Find your own move|自力で突破口を探す
# 条待检验|$1 pending|$1件の確認待ち
全部技巧|All techniques|全技法
全部进度|All stages|全段階
如何掌握一道错题？|How do I master a missed step?|間違えた手順を習得するには？
基础、应用各需一次答对一道新题，独立阶段需连续通过两道不同新题。再到混合训练中独立发现并用对该技巧，才算掌握。混合训练不受下方筛选限制，优先抽取待检验技巧，结合其他技巧随机出题。每次独立通过只认证一条对应错题。基础通过后隔一天，应用通过后按技巧分数隔三天或七天复习。答错或看讲解后回到基础，十分钟后再练。提前加练和原题重练不升级。旧版原题记录单独保留。未归类的步骤只能重练原题。|Pass a fresh puzzle on the first try at both Basics and Apply, then pass two different Solo puzzles in a row. Finally spot and use the technique yourself in mixed practice. Mixed practice ignores filters and prioritizes pending techniques among random puzzles. Each pass verifies one entry. Review after one day for Basics or three to seven days for Apply. Errors or explanations reset you to Basics with a retry in ten minutes. Early practice and repeats do not advance you. Legacy records are separate. Unclassified steps support repeats only.|基礎と応用では新問を各1問一発正解し、自力では異なる新問を2問連続で解きます。最後に混合練習で自分で技法を発見して使えば習得です。混合は絞り込みに関係なく確認待ちを優先し、他の技法も交えて出題します。合格ごとに1件を認定します。基礎は翌日、応用は得点に応じ3日後か7日後に復習します。ミスや解説後は基礎に戻り10分後に再挑戦します。前倒し練習や元問題では昇格しません。旧記録は別に保存し、未分類は元問題のみです。
全部关卡|All levels|全ステージ
继续第|Resume at |再開\x20
步|step|手順
连续推理至通关|Keep solving to the end|最後まで推理
自动复盘|Auto review|自動振り返り
上次整盘复盘|Last board review|前回の全盤振り返り
到期复习|Due reviews|復習期限
同类新题|New similar puzzle|類題
第 # 步|Step $1|手順 $1
原题重练|Retry original|元問題に再挑戦
次|times|回
未识别技巧|Unknown technique|技法不明
已过|Passed|合格
旧版原题|Legacy puzzle|旧問題
#新题|$1 new puzzle|$1新問
没有符合条件的步骤。|No matching steps.|該当する手順はありません。
通关后，答错或看过提示的步骤会自动收录在这里。|After a clear, mistakes and hinted steps appear here.|クリア後にミスやヒントを使った手順がここに入ります。
返回技巧练习|Back to drills|技法練習に戻る
返回复盘|Back to review|振り返りに戻る
新开|Start new|新規
替换当前整盘训练？|Replace this training board?|現在の盤面を置き換えますか？
将清除未完成的整盘进度。已通关的复盘和错题保留。|Unfinished progress will be lost. Reviews and saved mistakes remain.|途中の進捗は失われます。振り返りと間違い帳は残ります。
继续原局|Resume|続ける
选中空格，按数字键直接填数。想排除候选时，切换到「排除」再按数字。每步自动保存，通关后分析技巧。|Select a blank and enter a digit. Switch to Eliminate to remove a candidate. Moves save automatically. Techniques are analyzed at the end.|空きマスを選んで数字を入力します。候補を消すには削除に切り替えます。毎手自動保存し、クリア後に技法を分析します。
返回错题本|Back to notebook|間違い帳に戻る
暂时没有可验证的步骤，请换个区域观察。|No verifiable step here. Try another area.|検証できる手順がありません。別の範囲を調べましょう。
这格已经没有候选|No such candidate here|このマスには候補がありません
，请选择其他数字。|. Choose another digit.|。別の数字を選んでください。
这个候选需要保留。请再检查一下。|Keep this candidate. Check again.|この候補は残します。もう一度確認してください。
这个数字不能填在这里，请再试一次。|That digit cannot go here. Try again.|ここにその数字は入れられません。再挑戦しましょう。
已从|Removed from|削除対象
格排除|cells, candidate|マスから削除
已填入|Entered|入力済み
。继续找下一步。|. Find your next move.|。次の一手を探しましょう。
假设盘|Trial board|仮定盤
剩|Left|残り
返回作答|Back to answer|回答に戻る
自己作答|Try yourself|自分で解く
第|No. |第
填入数字|Enter digit|数字入力
选中空格，按数字键直接|Select a blank and use a digit to|空きマスを選んで数字で
混合训练战报|Mixed training report|混合練習レポート
独立发现|Found unaided|自力発見
个突破口|moves|手
通过掌握检验|Mastery verified|習得確認済み
独立完成|Independent|自力完了
查看讲解|See explanation|解説を見る
再练一轮|Another round|もう1セット
暂时未生成新局面|No fresh board available|新しい盤面がありません
已保留本轮完成的记录。|This round’s results are saved.|今回の記録を保存しました。
再试一次|Try again|再挑戦
看战报|Report|結果を見る
下一题|Next puzzle|次の問題
点选任意空格，再按数字键。当前要|Choose a blank and press a digit to |空きマスを選択し数字で
一个数字，也可以切换操作。| a digit. You can switch modes.|します。操作は切替可能です。
。系统将自动识别推理。|. Your technique will be identified automatically.|。技法は自動で判定します。
。提交后选择推理依据。|. Choose your reasoning after submitting.|。提出後に根拠を選びます。
哪个数字？|Which digit?|どの数字ですか？
请选择空格。|Select a blank.|空きマスを選んでください。
先点选你发现的空格。|First select the blank you found.|見つけた空きマスを選んでください。
暂时无法验证这一步。检查候选和行列宫限制，再试一次。|Cannot verify this move. Check candidates, rows, columns and boxes.|手順を検証できません。候補・行・列・ブロックを再確認してください。
你用的是什么技巧？|Which technique did you use?|使った技法は？
用所选技巧无法验证这一步。检查数字、位置和依据后再试，本题记为重试。|This technique does not justify your move. Check the digit, cell and reason. This counts as a retry.|この技法では検証できません。数字・場所・根拠を確認しましょう。再挑戦になります。
返回观察|Back to board|盤面に戻る
独立发现，返回计划查看评估。|Found unaided. See your plan for assessment.|自力で発見しました。計画で評価を確認できます。
本次有提示或重试，继续巩固。|You used help or retried. Keep practicing.|ヒントや再挑戦がありました。練習を続けましょう。
通过混合检验，已掌握！|Mixed test passed. Mastered!|混合テスト合格。習得！
独立发现！|Found unaided!|自力で発見！
本次不计独立通过。|Does not count as independent.|自力合格の対象外です。
暂时未生成匹配的新题|No matching new puzzle|該当する新問がありません
已保留复习进度。|Review progress saved.|復習の進捗を保存しました。
重新生成|Regenerate|再生成
独立推理|Independent reasoning|自力推理
掌握|Mastery|習得
练同类|Similar drill|類題練習
手写笔记|Manual notes|手書きメモ
看解析|Solution|解説
结束标记|End notes|メモ終了
点空格后按数字键修改|Select a blank and use digits to edit|空きマスを選び数字で編集
笔记|Notes|メモ
，再按可恢复。结束标记后作答。|. Press again to restore. Exit notes to answer.|。再度押して復元し、メモを終了して回答します。
请选择符合行、列、宫限制的数字。|Choose a digit allowed by the row, column and box.|行・列・ブロックに合う数字を選びます。
与原步骤排除的候选不同。再检查金格和相邻区域。|That differs from the original elimination. Check the gold cells and nearby units.|元の削除と違います。金色のマスと周辺を確認しましょう。
再检查同行、同列和同宫。需要帮助时可点「提示」。|Check the row, column and box again. Tap Hint for help.|行・列・ブロックを再確認しましょう。困ったらヒントを押してください。
本次有错答或提示，稍后再练。|Error or hint used. Practice again later.|ミスかヒントがありました。後で練習しましょう。
原题答对！|Original solved!|元問題正解！
原题答对！通过同类新题才能升级。|Original solved! Pass a fresh puzzle to advance.|元問題正解！類題で昇格できます。
对照原盘检查候选。|Check candidates against the original board.|元の盤面で候補を確認します。
提示后|After hint|ヒント後
教学中|Guided|ガイド中
全程独立|Fully independent|すべて自力
技巧按操作前的盘面推断，可能与你的思路不同。多种解法只统计一种，未归类步骤不计入掌握。|Techniques are inferred from the board before each move and may differ from your reasoning. Only one solution counts. Unclassified moves do not affect mastery.|操作前の盤面から技法を推定するため実際の考え方と異なる場合があります。複数の解法でも一つだけ集計し、未分類は習得に含めません。
暂无|None yet|まだありません
建议强化|Needs work|強化候補
已识别技巧均为独立完成。|All identified steps were independent.|判定できた手順はすべて自力でした。
#独立指未看过该步提示。提示后指看过相关提示，退出后自行操作。技巧由当时盘面推断，无法确认时列为未归类。|$1Independent means no hint for that step. After hint means you acted after leaving a relevant hint. Techniques are inferred from the board. Uncertain steps are unclassified.|$1自力はヒントなし、ヒント後は関連ヒントを閉じてから操作した手順です。技法は当時の盤面から推定し、不明な場合は未分類とします。
只统计更新后的步骤。|Only new steps count.|更新後の手順のみ集計します。
旧存档没有步骤记录。以下为引擎生成的参考解法，不计入个人统计。|This old save has no moves. The sample solution below does not affect your stats.|旧データに手順がありません。以下の参考解法は成績に含みません。
整盘通关复盘|Full board review|全盤振り返り
# 步|$1 steps|$1手
逐步回看|Step replay|手順再生
技巧明细|Technique breakdown|技法の内訳
点技巧筛选回看|Filter replay by technique|技法で絞り込み
技巧|Technique|技法
专项|Drill|個別
整盘错题本|Board notebook|全盤の間違い帳
本关错题本|Level notebook|この面の間違い帳
弱项强化|Work on weaknesses|弱点強化
步数|Steps|手数
独立指未看提示且首次提交正确。重试和提示后完成的步骤已加入错题本。|Independent means correct on the first try without hints. Retried and assisted steps are in your notebook.|自力はヒントなしの一発正解です。再挑戦やヒント後の手順は間違い帳に保存しました。
统计正确填数和有效候选排除。手写笔记和已撤销的操作不计入。|Counts correct entries and valid eliminations. Notes and undone moves are excluded.|正しい入力と有効な候補削除を集計します。メモや取り消した操作は除外します。
优先练习错答或提示较多的技巧，同等情况下先练掌握度较低的技巧。|Practice techniques with frequent mistakes or hints first. Ties favor lower mastery.|ミスやヒントが多い技法を優先し、同数なら習得度が低い技法を練習します。
再练一盘|Another board|もう1局
返回游戏|Back to game|ゲームに戻る
返回通关页|Back to results|結果に戻る
点选多个空格，再点数字统一标记|Select several cells, then tap a digit to mark them|複数マスを選び、数字で一括メモ
蓝底为手写标记，「改候选」可排除灰色数字|Blue digits are notes. Edit candidates to remove gray digits.|青はメモ、灰色は候補編集で削除できます
已恢复手写笔记|Notes restored|メモを復元しました
暂时没有找到可验证的推理，请先尝试其他区域|No verified step found. Try another area.|検証できる手順がありません。別の範囲を調べましょう。
结束教学|End lesson|ガイド終了
专项回看|Drill replay|個別振り返り
强化训练|Focused practice|強化練習
练习目录|Drill library|練習一覧
查看战报|View report|結果を見る
点选位置|Select cells|位置選択
看结果|Results|結果
复习|Review|復習
加练|Extra practice|追加練習
继续检验|Continue test|確認を続ける
再练新题|New puzzle|新問
通过|Passed|合格
观察区域|Focus area|注目範囲
被排除|Ruled out|除外済み
依据|Evidence|根拠
已选|Selected|選択中
点「下一步」继续推理|Tap Next to continue|次へ進んで推理しましょう
请用数字键回答。|Use the number pad to answer.|数字キーで回答してください。
分别假设中心取两个不同的数，检查两翼被迫留下的共同候选。|Try both pivot digits. Which digit must one wing or the other take?|中心の2候補を順に仮定します。どちらかの翼に必ず残る共通候補は何ですか？
分别试推金格的两个候选。哪一个会令其他空格或某个区域无解？|Try each gold candidate. Which leaves a cell or a unit with no solution?|金色のマスの2候補を試しましょう。どちらでマスや範囲に矛盾が出ますか？
这个候选在之前的推理中已经排除，再检查一次。|Already eliminated in a previous step. Check again.|前の推理で削除済みです。再確認しましょう。
已有|Already present|配置済み
，它与金格不能重复。再试一次。|. It cannot repeat in the gold cell. Try again.|。金色のマスと重複できません。再挑戦しましょう。
请直接点选棋盘上的空格。|Tap a blank on the board.|盤面の空きマスをタップしてください。
请在|Choose a blank in |次の範囲で選択\x20
内选一个空格。|.|の空きマスを選択してください。
这个位置已经在前面的推理中被排除。|This position was ruled out earlier.|この位置は前の推理で除外済みです。
的同数挡住了这个位置。| blocks this position with the same digit.|の同じ数字でこの位置は除外されます。
请检查这个格子的候选是否符合题目中的组合。|Do this cell’s candidates fit the requested combination?|このマスの候補は指定の組み合わせに合いますか？
位置正确！还要找|Correct! Find |正解！あと
格。| more cells.|マス。
金格是推理依据，需要保留。|Keep the gold cells as evidence.|金色のマスは根拠として残します。
检查这个空格是否还有候选|Check whether this cell still allows |このマスの候補を確認\x20
，它是否受金格限制？|. Is it affected by the gold cells?|。金色のマスの影響を受けますか？
排除正确！再找|Correct elimination! Find |削除正解！あと
个同样受影响的格子。| more affected cells.|マス探しましょう。
定位正确！请用数字键在金格填入刚才追踪的数字。|Correct! Enter the digit you tracked in the gold cell.|正解！追っていた数字を金色のマスに入力しましょう。
定位正确！用数字键填入刚才追踪的数字，再看它如何影响下一格。|Correct! Enter that digit and check its effect on the next cell.|正解！数字を入力し、次のマスへの影響を確認しましょう。
定位正确！请自己在选中格填数|Correct! Fill the selected cell yourself.|正解！選択マスに自分で入力しましょう。
推理正确，已在自动候选中排除。可撤销|Correct! Removed from auto candidates. Undo is available.|正解！自動候補から削除しました。取り消せます。
现在可以排除|Now eliminate |削除可能\x20
推理正确！|Correct reasoning!|推理正解！
根据提示完成这一步。|Finish the step using the hint.|ヒントでこの手順を終えましょう。
先检查红格，错误数字会影响推理|Check red cells first. Errors affect your reasoning.|先に赤いマスを確認しましょう。ミスは推理に影響します。
训练暂未开始|Training has not started|練習開始前
请检查登录和网络状态，也可以返回计划选择其他练习。|Check your connection and sign-in, or choose another drill in your plan.|ログインと通信を確認するか、計画で別の練習を選んでください。
返回计划|Back to plan|計画へ
暂时没有生成合适的题目，请再试一次|No suitable puzzle yet. Try again.|適切な問題がありません。再試行してください。
讲解后通过|Solved with explanation|解説後に正解
独立答对|Solved unaided|自力正解
已安排同类题强化。|Similar practice scheduled.|類題を予定しました。
推荐进入「|Recommended stage · |推奨段階\x20
」阶段。|.|。
已掌握！两周后安排复习。|Mastered! Review in two weeks.|習得！2週間後に復習します。
掌握度|Mastery|習得度
返回计划查看评估。|See your plan for results.|計画で評価を確認してください。
本次有错答或讲解，回到基础。|Error or explanation used. Back to Basics.|ミスか解説があり基礎に戻ります。
新题一次答对！|New puzzle solved on first try!|新問に一発正解！
强化训练完成|Practice complete|強化練習完了
5 题中有|Of 5 puzzles, |5問中\x20
题一次通过| passed on the first try|問一発正解
下次优先巩固|Focus next on|次の重点
本轮全部一次通过！|All correct on the first try!|すべて一発正解！
再练 5 题|Another 5|さらに5問
查看掌握度|See mastery|習得度を見る
本题参考解法|Sample solution|参考解法
杀手、对角线、温度计|Killer, Diagonal, Thermo|キラー・対角線・サーモ
待巩固|Needs review|要復習
# 待复习#|$1 due $2|$1 復習待ち $2
先练#|Practice $1 first|$1を優先
专项练习|Focused drills|個別練習
自动分级|Auto level|自動判定
掌握度如何计算？|How is mastery calculated?|習得度の計算方法は？
跟练有分步引导，应用减少高亮，独立需要自行推理。首次答对分别加 15、15、10 分，最高可达 30、60、100 分。90 分算专项掌握。错题本另需通过混合检验。每题答错扣 12 分，只看讲解扣 4 分，重试完成不加分。连续两题在推荐或更高阶段一次通过可解除巩固。强化训练按弱项、到期复习与进度自动选题。数据保存在本浏览器。|Guided steps give way to fewer highlights and then solo reasoning. First tries earn 15, 15 and 10 points up to 30, 60 and 100. Mastery starts at 90. Notebook entries also require a mixed test. Mistakes cost 12 points, viewing only costs 4, retries earn none. Pass twice in a row at your level or higher on the first try to leave reinforcement. Practice adapts to weaknesses, reviews and progress. Data stays in this browser.|ガイド、強調を減らす応用、自力の順に進みます。一発正解で15・15・10点、上限は30・60・100点です。90点で習得し、間違い帳は混合テストも必要です。ミスは12点減、解説のみは4点減、再挑戦は加点なしです。推奨以上で2問連続一発正解すると強化を解除します。弱点・復習期限・進捗で出題し、このブラウザーに保存します。
查看个人学习计划|My study plan|学習計画
上次通关复盘|Last clear review|前回の振り返り
完成 #|Completed $1|完了 $1
一次通过 #|First try $1|一発正解 $1
独立答对 #|Unaided $1|自力正解 $1
连对 #|Streak $1|連続正解 $1
棋盘配色|Board colors|盤面の色
远征首通获得 10 金币，首领关 50 金币。自由挑战首通按难度奖励 10 至 50 金币。选择喜欢的选中格颜色。|First clears earn 10 coins for quests, 50 for bosses and 10–50 in free play by difficulty. Choose a selection color.|初回は遠征10、ボス50、自由挑戦は難易度により10〜50コインです。選択色を選んでください。
已拥有|Owned|所有済み
金币不足，继续闯关吧|Need more coins. Keep playing!|コインが足りません。挑戦を続けましょう。
游客进度保存在本机。登录后可在大厅查看同步状态。|Guest saves stay on this device. Sign in to see sync status in the lobby.|ゲストデータは端末内に保存します。ログイン後ロビーで同期を確認できます。
高亮同行、同列和同宫|Highlight row, column and box|行・列・ブロックを強調
显示数字剩余数量|Show remaining digit counts|数字の残数を表示
开|On|オン
远征暂停|Quest paused|遠征中断
当前用时|Elapsed|経過時間
重新开始？|Restart?|最初から？
本关填写的数字、笔记和计时将清空。|Entries, notes and time for this level will reset.|この面の入力・メモ・時間をリセットします。
保留金币和通关纪录。|Coins and records are kept.|コインと記録は残ります。
「自由挑战」可任选难度和题号，每题独立存档。打开「关卡地图」跟着骑士找下一关。点击路标查看关卡，攻下城堡可获得区域印章。自由挑战中点「技巧练习」可专项练习本题涉及的技巧。|Free play saves each difficulty and puzzle separately. Follow the knight on the map, tap signs to inspect levels and conquer castles for seals. Practice techniques from your puzzle in the academy.|自由挑戦は難易度と問題ごとに保存します。マップで騎士を追い、標識で面を確認し、城を攻略して印章を集めましょう。技法練習でこの問題の技法を学べます。
点「提示」会分析全盘，先说明从哪里入手和原因，再逐步高亮。想专门研究某一格，先点空格，再点「提示」切换到「选中格」。切换不重复计次。打开「连续教学」后，每完成一次填数或排除，系统都会重新分析全盘并自动开始下一步，直到通关。左右方向键翻页，点「退出」或按 Esc 随时回到游戏。教学期间暂停计时，答错不扣时。通关后可打开「通关复盘」，按技巧回看高亮推理，或直接练习本关弱项。在「技巧练习」中也能打开上次通关复盘和全部错题。错题本会收录通关时有错答或提示的步骤，通过三档新题后，再到混合训练里自行找出突破口，完成掌握检验。整盘混合训练会保留已经证明的候选排除，通关后可逐步回看、强化弱项。|Hints analyze the board and explain where to start before highlighting each step. Select a blank and switch to Selected cell for a closer look at no extra cost. Continuous lessons analyze every entry and elimination until you finish. Use arrows to turn pages and Esc to exit. Lessons pause time and penalties. After clearing, replay by technique or practice weak areas. The academy keeps your latest review and notebook. Mistakes and assisted steps go into the notebook. Pass three levels on new puzzles and a mixed test to master them. Full mixed training retains proven eliminations and supports step replay.|ヒントは全盤を分析し、着目点と理由を説明して順に強調します。空きマスを選び選択マスに切り替えても回数は増えません。連続ガイドは入力や削除ごとにクリアまで再分析します。矢印でページ移動し、Escで終了します。ガイド中は計時と罰秒を停止します。クリア後は技法別に振り返り、弱点を練習できます。技法練習には最新の振り返りと間違い帳が残ります。ミスやヒント使用手順は新問3段階と混合テストで習得します。全盤混合では証明済みの削除を保持し、手順を再生できます。
每行、每列和每个粗线九宫格都要填入 1 到 9，每个数字只出现一次。|Fill each row, column and bold box with 1–9 exactly once.|各行・列・太枠のブロックに1〜9を一度ずつ入れます。
选中空格后点击数字。填数时不提示对错。填满后若未通关，请自行检查或点「提示」。每次错填在通关时加计 10 秒。|Select a cell and enter a digit. Entries are not graded on screen. If a full grid does not clear, review it or tap Hint. Each mistake adds 10 seconds at completion.|マスを選んで数字を入力します。入力時に正誤は表示されません。全マスを埋めてもクリアできない場合は、見直すかヒントを使いましょう。クリア時にミス1回につき10秒加算されます。
先点辅助数字，再连续点不同空格，再点同一格会取消。点同一个数字、点「填数」或按 Esc 结束连标。已选空格时，可先点「连标」再选数字。|Choose a note digit, then tap blanks to toggle it. Tap that digit again, Fill or Esc to stop. If a cell is selected, use Repeat first.|メモ数字を選んで空きマスを順にタップし、再タップで解除します。同じ数字・入力・Escで終了します。選択中は先に連続を押します。
选中空格后，在棋盘下的「辅助标记」一排点几个可能的数字，再点可单独取消。蓝底小数字是手写标记。长按大数字或按 Shift 加数字也能标记。点已填数字可高亮全盘相同数字和候选。|Select a blank and toggle notes below the board. Blue digits are notes. Long press a digit or use Shift plus a digit. Tap a filled cell to highlight matching digits and candidates.|空きマスを選び盤下の数字でメモを切り替えます。青い数字がメモです。長押しやShiftと数字でも記入できます。入力済みの数字で同じ数字と候補を強調します。
「自动候选」根据行、列、宫计算，不读取答案。点「改候选」后用大数字键逐个排除，再点恢复。关闭自动候选可回到独立保存的手写笔记。|Auto candidates use only row, column and box rules. Edit candidates lets you remove and restore them. Turn it off to return to separate manual notes.|自動候補は行・列・ブロックの制約だけで計算します。候補編集で削除・復元し、オフで別保存のメモに戻ります。
「多选」可同时编辑多个空格。点数字补齐所有允许的位置，全部已有时再点就移除。点「填数」结束多选。|Select multiple blanks. Tap a digit to add it wherever allowed, or remove it if already present everywhere. Tap Fill to stop.|複数の空きマスを選び数字で可能な場所に一括記入し、すべてにある場合は削除します。入力で終了します。
方向键移动，N 切换大键盘的输入方式，A 切换自动候选，Shift + 数字临时标记，Shift + 点击多选，退格擦除，Ctrl / ⌘ + Z 撤销，加 Shift 重做。|Arrows move, N switches input, A toggles candidates, Shift plus a digit adds notes, Shift-click selects multiple cells, Backspace erases, Ctrl or ⌘ + Z undoes. Add Shift to redo.|矢印で移動、Nで入力切替、Aで自動候補、Shiftと数字でメモ、Shiftクリックで複数選択、Backspaceで消去、Ctrlまたは⌘ + Zで取り消し、Shift追加でやり直します。
风车|Windmill|風車
古树|Ancient tree|古木
冰晶|Ice crystal|氷晶
落日|Sunset|夕日
星云|Nebula|星雲
全境征服|All realms conquered|全地域制覇
，已获得|, earned|、獲得済み
印章|Seal|印章
通关第|Clear level |クリア条件\x20
关后解锁| to unlock|で解放
最佳|Best|ベスト
已用时|Elapsed|経過
首通 +|First clear +|初回 +
回到前线|Return to front|前線に戻る
再战一局|Play again|再挑戦
挑战首领|Challenge boss|ボスに挑戦
首领战|Boss battle|ボス戦
已获|Earned|獲得済み
可挑战|Available|挑戦可能
首领，|Boss, |ボス、
每日赛|Daily race|デイリー
复核收回|Revoked|取消済み
即将开始|Upcoming|開催予定
已结束|Ended|終了
领取奖励|Claim reward|報酬受取
# 至 #|$1 to $2|$1〜$2
暂无限时活动，先去领取今日补给吧。|No limited events. Claim your daily supplies!|イベントはありません。今日の補給を受け取ろう！
已签到|Checked in|受取済み
七日补给|Weekly supplies|7日間の補給
连续签到 # 天|$1-day streak|連続$1日
每天手动签到一次，连续七天后开始下一轮。断签从第一天重新开始，跨赛季保留连签。每日登录礼仍自动发放。|Check in once a day. A new cycle begins after seven days. Miss a day and start over.|毎日1回受け取り、7日で次の周期へ進みます。途切れると初日に戻ります。
近 31 天|Last 31 days|最近31日間
已签到 # 天|Checked in $1 days|$1日受取済み
今日已签到|Checked in today|本日受取済み
签到领取|Check in|受け取る
第 # 天|Day $1|$1日目
待解锁|Locked|未解放
今天就开始第一天吧。|Start your streak today!|今日から始めよう！
免费解锁|Free unlock|無料解放
# 截止。使用本季有效积分，领取不会消耗积分。赛季结束后未领星币失效。|Ends $1. Claiming does not spend season points. Unclaimed stars expire at season end.|$1終了。今季の有効ポイントは受取時に減りません。未受取のスターはシーズン終了時に失効します。
查看积分任务|Point missions|得点ミッション
下一阶还差|Needed for next tier|次の段階まで
已满阶|Max tier|最高段階
第 # 阶|Tier $1|第$1段階
可领取|Ready|受取可能
收件箱|Inbox|受信箱
# 封|$1 messages|$1通
全部已读|Read all|全て既読
领取全部附件|Claim all gifts|一括受取
# 到期|Expires $1|$1期限
收起|Collapse|閉じる
查看|Open|開く
附件已领取|Gift claimed|受取済み
领取附件|Claim gift|添付受取
暂无站内信。运营通知和奖励附件会显示在这里。|No mail yet. News and gifts will appear here.|メールはありません。お知らせや報酬がここに届きます。
赛季分|Season points|シーズンポイント
领取成功|Claimed|受け取りました
请重新同步|Sync again|再同期してください
明日再试|Try tomorrow|明日再挑戦
秒|sec|秒
未完赛|Unfinished|未完走
解锁|Unlock|解放
多玩多得|More ways to earn|報酬の獲得方法
北京时间每日刷新计奖次数。同一题每季只计一次，达到上限后仍可练习。任务奖励额外叠加。|Limits reset daily at UTC+8 midnight. Each puzzle pays once per season. Keep practicing after the limit. Missions stack.|北京時間0時に上限を更新します。同じ問題の報酬は毎季1回です。上限後も練習でき、ミッション報酬は加算されます。
计奖需要在线完成，缺少完整操作记录的旧进度可以继续练习。未用提示但有错误得基础分，使用提示按比例取整。整盘混合与自由挑战共用题目额度，单步混合独立作答计入技巧练习。错题原题和同类新题均可计奖。|Finish online for rewards. Old incomplete logs allow practice only. Errors without hints earn base points. Hints scale points down to whole numbers. Full mixed and free play share a quota. Solo mixed steps count as drills. Both original and fresh reviews qualify.|報酬はオンライン完了が条件です。旧記録は練習のみです。ヒントなしでミスがあると基本点、ヒントありは割合計算で整数にします。全盤混合は自由挑戦と枠を共有し、混合の自力一手は技法練習に含まれます。復習は元問題も新問も対象です。
暂停计奖|Rewards paused|報酬休止
无错加 # 分|Perfect +$1 pts|ミスなし +$1点
辅助得 #%|Assisted $1%|補助あり $1%
每题 # 星币|$1 stars per puzzle|1問 $1スター
每日赛完赛 +# 分，零错误额外 +# 分。下列任务可叠加，达成自动发奖。限时目标含罚时。|Daily finish +$1 pts, flawless bonus +$2 pts. Missions stack and pay automatically. Time goals include penalties.|デイリー完走 +$1点、ノーミスでさらに +$2点。ミッションは重複可能で自動付与されます。制限時間には罰秒を含みます。
星币兑换|Star exchange|スター交換
头像将展示在大厅和排行榜。跨季保留，随时切换。|Avatars appear in the lobby and rankings. Keep them across seasons and switch anytime.|ロビーとランキングに表示します。シーズンを越えて保持し、いつでも変更できます。
段位之路|Rank path|ランクの道
每季达段奖励一次|Once per rank per season|各シーズン各ランク1回
赛季榜|Season standings|シーズン順位
前 20|Top 20|上位20名
历季战绩|Past seasons|過去のシーズン
奖励记录|Reward history|報酬履歴
最近 30 条|Latest 30|最新30件
成绩复核|Result review|成績審査
成绩已恢复|Restored|復元済み
复核完成，维持撤销|Revocation upheld|取消確定
已申请复核，等待处理|Appeal pending|審査待ち
成绩已撤销|Result revoked|成績取消済み
申请复核|Appeal|再審査申請
提交说明|Submit reason|理由を送信
今日暂无任务|No missions today|今日のミッションなし
每日赛已完成，还可以挑战其他玩法。|Daily complete. Try another mode.|デイリー完了。他のモードにも挑戦しましょう。
每日赛暂停中|Daily race paused|デイリー休止中
暂无开放成就|No active achievements|実績なし
使用中|Equipped|使用中
使用|Equip|使用
起点|Start|開始
我的排名 #|My rank $1|自分の順位 $1
暂未上榜|Unranked|未ランク
获得积分，抢先上榜|Earn points to join|ポイントを獲得して参加
赛季结束后在这里回顾成绩|Season results appear here after closing|終了後ここに成績を表示します
复核申请已提交|Appeal submitted|審査申請済み
开始后离开仍会计时，每错一次加 10 秒。开始挑战？|The clock keeps running if you leave. Each mistake adds 10 seconds. Start?|離れても計時は続きます。ミスごとに10秒加算されます。開始しますか？
还差|Needed|あと
已使用|Equipped|装備済み
请返回大厅登录后查看赛季|Sign in at the lobby to see the season|ロビーでログインしてください
蓝莓王|Blueberry King|ブルーベリー王
薄荷芽|Mint Sprout|ミントの芽
蜜桃芽|Peach Sprout|桃の芽
琥珀王|Amber King|琥珀王
星夜王|Starlight King|星夜王
# 结束|Ends $1|$1終了
距|To|次まで
已达最高段位|Max rank|最高ランク
任务|Missions|ミッション
徽章|Badges|バッジ
登录解锁任务与成就|Sign in for missions and achievements|ログインでミッションと実績を解放
冒险等级提升！|Adventure level up!|冒険レベルアップ！
最高段位|Best rank|最高ランク
需提前在账号安全页生成 48 位密钥。重置后所有设备退出，双重验证仍有效。|Generate a 48-character key in Account Security in advance. Reset signs out all devices. Two-factor authentication stays active.|事前にセキュリティ画面で48文字のキーを作成します。再設定で全端末からログアウトします。二要素認証は継続します。
密码已重置，请重新登录|Password reset. Sign in again.|再設定しました。再ログインしてください。
每日竞速累计完赛 # 次|Daily finishes · $1|デイリー完走 $1回
近 7 天成绩|Last 7 days|過去7日間
账号安全与登录设备|Security and devices|セキュリティと端末
修改密码|Change password|パスワード変更
错误 # 次|$1 errors|ミス $1回
还没有完赛记录|No finishes yet|完走記録なし
当前密码|Current password|現在のパスワード
动态验证码（已绑定时填写）|Authenticator code if enabled|認証コード（設定時）
修改后所有设备都需要重新登录。|Sign in again on all devices after changing.|変更後は全端末で再ログインしてください。
保存密码|Save password|保存
#等待首位通关者|$1Awaiting first clear|$1初クリア待ち
层|Floor|階
继续攀登|Continue climb|登り続ける
逐层挑战|Climb the tower|階ごとに挑戦
点亮技巧成长树|Build your skill tree|技法ツリーを育成
首领剩余 # 生命|Boss HP $1|ボス残りHP $1
已击败 # 位|$1 defeated|$1体撃破
集结伙伴|Gather allies|仲間を集める
合力讨伐首领|Defeat bosses together|協力してボス討伐
待处理|Pending|保留中
进行中|Active|進行中
可领|Claimable|受取可能
阶|Tier|段階
礼|Gift|ギフト
公告|News|お知らせ
已完赛|Finished|完走済み
继续比赛|Resume race|再開
暂无开放的任务|No active missions|ミッションなし
人参赛|players|人参加
人完成|finished|人完走
今日挑战进行中|Race in progress|挑戦中
暂停开放|Paused|休止中
查看成绩|Results|成績
连续|Streak|連続
共|Total|合計
章|Chapter|章
五境全通|All realms cleared|全地域制覇
50 关征服|50 levels conquered|50面制覇
题待复习|due|復習待ち
游客|Guest|ゲスト
选择要保留的进度|Choose which progress to keep|残すデータを選択
另一设备也更新过存档。选择后会替换另一版本，请先关闭其他游戏页面。|Another device updated this save. Close other game tabs first. Your choice will overwrite the other version.|他の端末で更新されました。他のゲーム画面を閉じてください。選んだデータでもう一方を上書きします。
使用云端|Use cloud|クラウドを使用
已通关 # 题|$1 cleared|$1問クリア
保留本机|Keep local|端末を使用
存档版本冲突|Save conflict|保存の競合
带上游客进度？|Import guest progress?|ゲストの進捗を引き継ぎますか？
这个账号还没有云端存档。可以复制本机的关卡、练习和错题记录，游客存档仍会保留。|No cloud save yet. Copy levels, drills and mistakes from this device. The guest save is kept.|クラウドデータはありません。端末のステージ・練習・間違い帳をコピーできます。ゲストデータは残ります。
复制游客进度|Copy guest progress|引き継ぐ
从头开始|Start fresh|最初から
自动同步|Auto sync|自動同期
准备好了吗？|Ready?|準備はいいですか？
每天一次，全服同题。开始后持续计时，离开页面也不会暂停。答错一次加 10 秒，允许标记，不提供解题提示。北京时间零点截止。|One shared puzzle per day. Time keeps running after leaving. Errors add 10 seconds. Notes allowed, no hints. Ends at midnight UTC+8.|全員同じ問題で1日1回です。離れても計時は続き、ミスで10秒加算します。メモ可、ヒントなし。北京時間0時締切です。
开始计时|Start timer|計時開始
好友对战|Friend match|フレンド対戦
重新同步|Resync|再同期
返回公会|Back to guild|ギルドへ
返回竞技场|Arena|アリーナへ
分享本场战绩|Share result|成績を共有
查看赛季奖励|Season rewards|シーズン報酬
错误|Errors|ミス
预计伤害|Projected damage|予想ダメージ
罚时|Penalty|罰秒
空格|Blanks|空き
奖励到账|Rewards received|報酬獲得
战|Battle|戦
首领生命|Boss HP|ボスHP
填数有误|Wrong digit|不正解
填数有误，计时 +10 秒|Incorrect · +10 seconds|不正解・10秒加算
正确填数会锁定，离开仍计时|Correct entries lock. Time keeps running when you leave.|正解は固定され、離れても計時は続きます。
本局成绩已撤销|Result revoked|成績取消済み
本局不再参与排名。若有疑问，请联系运营复核。|This game no longer counts toward rankings. Contact support with questions.|ランキング対象外です。ご質問は運営まで。
造成|Dealt|与えた
点伤害！|damage!|ダメージ！
获得|Earned|獲得
公会经验。本周合力击败|guild XP. Bosses defeated this week|ギルド経験値。今週の撃破数
位首领，当前首领剩余|bosses. Remaining HP|体。残りHP
点生命。|HP.|HP。
完赛！|Finished!|完走！
次。|times.|回。
轮成绩已计入本周排名。|round added to weekly standings.|ラウンドの成績を週間順位に反映しました。
双方完赛后可在竞技场查看胜负。|See the outcome in the arena after both finish.|両者完走後にアリーナで勝敗を確認できます。
今日第|Today’s rank |本日第
名|place|位
次。今日累计获得|times. Earned today|回。本日の獲得
积分、|pts, |ポイント、
星币。|stars.|スター。
本步 +|Move +|この手 +
提交未确认|Submission unconfirmed|送信未確認
请先在大厅登录|Sign in at the lobby first|ロビーでログインしてください
轮|Round|ラウンド
截止|Deadline|締切
忘记密码时使用，不会解除双重验证。生成新密钥会使原密钥失效。|Use if you forget your password. Two-factor authentication stays enabled. A new key invalidates the old one.|パスワードを忘れた時に使用します。二要素認証は解除されません。再発行すると旧キーは無効になります。
已开启|Enabled|有効
关闭验证|Disable|解除
下次登录需要密码和动态验证码。请将一次性恢复码保存在安全位置。|Next sign-in requires your password and code. Keep your recovery code safe.|次回はパスワードと認証コードが必要です。復旧コードを安全に保管してください。
有效至|Valid until|有効期限
尚未设置|Not set|未設定
最近访问 #|Last seen $1|最終アクセス $1
到期 #|Expires $1|期限 $1
生成密码重置密钥|Generate reset key|再設定キーを発行
生成新密钥|New key|再発行
请离线保存重置密钥|Save your reset key offline|キーをオフラインで保管してください
仅显示一次，有效期 90 天。可在大厅登录页重设密码。请勿分享。|Shown once. Valid for 90 days. Reset from the lobby sign-in page. Do not share.|表示は一度のみで90日間有効です。ロビーのログイン画面で再設定できます。共有しないでください。
已保存|Saved|保存済み
关闭双重验证|Disable two-factor authentication|二要素認証を解除
确认关闭|Confirm disable|解除を確定
验证身份|Verify identity|本人確認
在验证器中手动添加账号「数独远征|Add an account in your authenticator named “Sudoku Quest|認証アプリに「数独遠征
#」，选择基于时间的 6 位验证码。请在 10 分钟内完成。|$1”. Use a time-based six-digit code. Finish within ten minutes.|$1」を追加し、時刻ベースの6桁を選んで10分以内に完了してください。
验证并开启|Verify and enable|確認して有効化
请保存一次性恢复码|Save the single-use recovery code|使い切りの復旧コードを保存してください
此码仅显示一次。无法使用验证器时，在登录页与密码一同填写。使用后将关闭双重验证并注销其他设备，请重新绑定。|Shown once. If you lose your authenticator, use this with your password. It disables two-factor authentication and signs out other devices. Set it up again afterward.|表示は一度だけです。認証アプリが使えない場合にパスワードと入力します。二要素認証が解除され、他端末からログアウトします。再設定してください。
已安全保存|Stored safely|保存しました
退出该设备|Sign out device|端末をログアウト
退出所有其他设备|Sign out other devices|他端末をすべてログアウト
对应设备需要重新登录，未同步进度可能丢失。|Sign-in will be required again. Unsynced progress may be lost.|再ログインが必要です。未同期の進捗が消えることがあります。
确认退出|Confirm sign-out|ログアウトを確定
查找玩家|Find player|プレイヤー検索
撤回|Withdraw|撤回
同意|Accept|承認
拒绝|Decline|拒否
约战|Challenge|対戦
移除|Remove|削除
添加好友|Add friend|フレンド追加
通过玩家名或排行榜上的名片添加好友。|Add friends by name or ranking profile.|名前やランキングのカードから追加できます。
好友排行榜|Friend rankings|フレンド順位
本周完赛|Weekly finishes|今週の完走
场|matches|試合
今天还没有完赛记录。|No finishes today.|本日の完走なし。
含罚时，用时越短越好|Fastest time including penalties wins|罰秒込みの最短時間順
周一起累计，先比完赛次数，再比总用时|Since Monday, most finishes then fastest total time|週初めからの完走数順、次に合計時間順
邀请已过期|Invitation expired|招待期限切れ
等待回应|Awaiting reply|返答待ち
接受|Accept|受ける
本场成绩已撤销|Result revoked|成績取消済み
我方 #|You $1|自分 $1
对方 #|Rival $1|相手 $1
平局|Draw|引き分け
胜利|Win|勝利
惜败|Loss|敗北
未形成有效对局|No valid match|無効試合
等待对方有效成绩|Awaiting opponent’s result|相手の成績待ち
再战|Rematch|再戦
# 截止|Ends $1|締切 $1
对战邀请与进行中|Invites and active games|招待と対戦中
邀请发出后 48 小时内完成。接受后各自开局，双方完赛再揭晓成绩。每错一格加 10 秒，离开仍计时。|Finish within 48 hours of the invite. Start separately after acceptance. Results appear after both finish. Each mistake adds 10 seconds. Time runs while away.|招待から48時間以内に完走します。承認後に各自開始し、両者完走後に結果を表示します。ミスで10秒加算し、離れても計時します。
向好友发起挑战|Challenge a friend|フレンドに挑戦
暂无进行中的比赛。|No active games.|対戦中の試合はありません。
近期对战|Recent matches|最近の対戦
第一场对战结束后，将在这里记录胜负。|Your record appears after your first match.|初対戦後に成績を表示します。
# 开赛|Starts $1|$1開始
当前第|Current rank |現在第
周一 00:00 结算|Settled Monday at 00:00|月曜0時集計
全服同题，任选顺序。每轮一次，错填加 10 秒，离开仍计时。# 截止。|Everyone gets the same puzzles in any order. One attempt per round. Mistakes add 10 seconds. Time keeps running. Ends $1.|全員同じ問題で順番は自由です。各回1回、ミスで10秒加算します。離れても計時します。締切 $1。
复制链接|Copy link|リンクをコピー
分享|Share|共有
复制|Copy|コピー
近期战绩|Recent results|最近の成績
分享链接可由任何持有者查看，仅含本人公开名片和本场战绩。不会发送给其他人。|Anyone with the link can see your public profile and this result only. Nothing is sent automatically.|リンクがあれば公開カードと今回の成績だけを閲覧できます。自動送信はしません。
完成每日赛、锦标赛或好友对战后即可分享。|Finish a daily race, cup or friend match to share.|デイリー・大会・フレンド対戦を完了すると共有できます。
已分享|Shared|共有済み
还没有生成战绩链接。|No links yet.|リンクがありません。
复制名片链接|Copy profile link|カードリンクをコピー
公开名片|Public profile|公開カード
隐藏名片|Hide profile|非公開
邀请对战|Invite|対戦招待
同意申请|Accept request|申請承認
撤回申请|Withdraw request|申請撤回
计奖对局 # 场|Rewarded games $1|報酬対象 $1局
获得 # 枚荣誉|$1 honors|$1個の称号
进入每周锦标赛|Weekly cup|週間大会へ
战绩分享|Share results|成績共有
仅自己可见|Private|自分のみ
公开玩家名片|Public player card|カードを公開
隐藏后无法查看名片或新增好友申请，现有好友、榜单及对战不受影响。|Hiding blocks profile views and new requests. Existing friends, rankings and matches are unaffected.|非公開にすると閲覧や新規申請ができません。既存フレンド・順位・試合には影響しません。
登录后开启好友与对战|Sign in for friends and matches|ログインして対戦
链接已复制，可粘贴分享|Link copied. Paste to share.|リンクをコピーしました。貼り付けて共有できます。
复制分享链接|Copy share link|共有リンクをコピー
开始后持续计时，答错加 10 秒，每人只有一次机会。请在北京时间 # 前完赛。|One attempt. Time keeps running. Errors add 10 seconds. Finish by $1 UTC+8.|挑戦は1回で計時は続きます。ミスで10秒加算。北京時間$1までに完走してください。
发起同题对战|Same-puzzle duel|同じ問題で対戦
邀请有效期 48 小时，双方可以在不同时间开始比赛。对战不发放赛季积分。|Invite valid for 48 hours. Start separately. No season points.|招待は48時間有効。別々に開始でき、シーズン得点はありません。
发送挑战|Send challenge|対戦を申し込む
确认移除这位好友？|Remove friend?|フレンドを削除しますか？
未接受的约战也将取消。|Pending invites will be canceled.|未承認の招待も取り消します。
确认移除|Remove|削除
隐藏公开名片？|Hide public profile?|非公開にしますか？
将同时撤回所有战绩链接，恢复公开后需要重新生成。|All shared links will be revoked. Generate new ones after making your profile public again.|共有リンクはすべて無効になります。再公開後に作り直してください。
确认隐藏|Hide|非公開
请先公开名片|Make your profile public first|先にカードを公開してください
查看隐私设置|Privacy settings|公開設定
好友申请已发送|Request sent|申請済み
已成为好友|Now friends|フレンドになりました
挑战已发出|Challenge sent|対戦申込済み
已接受，准备好后再开局|Accepted. Start when ready.|承認済み。準備ができたら開始してください。
链接已撤回|Link revoked|リンク撤回済み
已更新|Updated|更新済み
暂时无法进入竞技场|Arena unavailable|アリーナを利用できません
王者|King|王者
落败|Lost|敗北
待复核|Under review|審査中
弃赛|Forfeit|棄権
未决胜|Undecided|未決着
每次错误罚时 10 秒。单挑限时 15 分钟，先填完的玩家若有罚时，对手可在罚时结束前反超。双方都未完赛且无人弃赛则不计分。排位每季从 1000 分起，按开局双方分差计算 Elo，系数 32。相同对手 24 小时最多 3 场排位。对手弃赛或被撤销成绩时，胜方至少填对 5 格才加分。可疑成绩先冻结，复核后更新。|Each mistake adds 10 seconds. Duels last 15 minutes. A rival can overtake during penalties. No score if neither finishes nor forfeits. Seasonal Elo starts at 1000 with K=32. Three ranked matches per opponent per 24 hours. After an opponent forfeits or is disqualified, five correct entries are required to gain points. Flagged results await review.|ミスごとに10秒加算します。対戦は15分間で罰秒中に逆転できます。両者未完走で棄権なしなら無得点です。今季のEloは1000開始、係数32です。同じ相手と24時間に3回までです。相手が棄権・失格の際は5マス以上の正解が加点条件です。疑義のある成績は審査まで保留します。
锦标赛从简单到困难，限时分别为 5、8、12 分钟。按有效完赛轮数降序、总用时含罚时升序排名，同分同时间并列。未完赛轮次不计，待审成绩暂不计入。比赛不改变原有周赛排名。|Tournament rounds last 5, 8 and 12 minutes from easy to hard. Most valid finishes wins, then lowest total time with penalties. Ties share rank. Incomplete and pending rounds are excluded. Weekly standings are separate.|大会は初級から順に5・8・12分です。有効完走数の多い順、次に罰秒込み合計時間の短い順です。同点同時間は同順位です。未完走・審査中は除外し、週間順位には影響しません。
等待匹配或候场时请留在本页。开局后离开仍计时，未完成本轮且连续失联 90 秒判弃赛。时间均为北京时间。|Stay here while waiting. Time runs after starting. Disconnecting for 90 seconds before finishing forfeits the round. Times use UTC+8.|待機中はこのページを開いてください。開始後は離れても計時し、未完走で90秒切断すると棄権です。時刻は北京時間です。
集合截止|Check-in closes|集合締切
等待第二位玩家|Waiting for opponent|相手待ち
进入候场|Join lobby|待機室へ
已满员|Full|満員
实时战况与冠军榜|Live results and champions|速報と優勝者
冠军|Champion|優勝
暂无有效名次|No valid ranks|有効順位なし
比赛进行中|In progress|試合中
名次|Place|順位
观战|Watch|観戦
详情|Details|詳細
已准备|Ready|準備完了
等待确认|Confirming|確認待ち
候场|Waiting|待機
填对|Correct|正解
准备中|Preparing|準備中
（我）|(me)|（自分）
# 轮|Round $1|第$1回
待审|Pending|審査待ち
离线|Offline|オフライン
错|Errors|ミス
待审成绩暂不计入|Pending results excluded|審査中は除外
比赛已结束|Match over|終了
观战中|Watching|観戦中
每 5 秒刷新一次|Updates every 5 seconds|5秒ごとに更新
本场已取消|Canceled|中止
确认超时、人数不足或赛程已取消。本场不计分。|Confirmation timed out, not enough players or event canceled.|確認時間切れ、人数不足、または大会中止です。
含待复核成绩，请稍后在最近战绩中查看。|Pending review. Check recent results later.|審査中です。後で最近の成績を確認してください。
对手弃赛或成绩无效，填对不足 5 格，本场不加分。|Opponent forfeited or result invalid. Fewer than five correct entries, no points.|相手の棄権か無効成績で、正解が5マス未満のため加点なしです。
本场排位变化|Rating change|レート変動
比赛结果|Result|試合結果
已退出本场比赛|You left the match|退出しました
已匹配对手，双方确认后进入倒计时。|Opponent found. Countdown after both confirm.|対戦成立。両者確認後にカウントダウンします。
请保持在线。至少 2 人开赛|Stay online. Two players required.|接続を維持してください。2人以上で開始します。
当前|Current|現在
人|players|人
开赛后揭晓题面|Puzzle revealed at start|開始時に問題を公開
我准备好了|Ready|準備完了
取消参加|Cancel entry|参加取消
参赛选手|Players|参加者
即时战况|Live standings|速報
罚时 +# 秒|Penalty +$1 s|罰秒 +$1秒
已完赛，等待结算|Finished. Awaiting results.|完走・集計待ち
退出并认负|Leave and forfeit|退出して棄権
正在寻找#对手|Finding a $1 opponent|$1の相手を検索中
仅匹配真实在线玩家。#|Real players only. $1|オンラインの実プレイヤーのみ。$1
排位|Ranked|ランク戦
等待越久，匹配分差范围越大。相同对手每天最多 3 场。|Rating range widens over time. Three games per opponent per day.|待つほどレート範囲が広がります。同じ相手とは1日3回までです。
等待选手|Waiting for players|選手待ち
填数有误，罚时 10 秒|Incorrect, +10 seconds|不正解・10秒加算
账号|Account|アカウント
前往大厅登录|Sign in at lobby|ロビーでログイン
连接中断，正在重试|Disconnected. Retrying…|切断しました。再接続中…
重新同步中|Resyncing|再同期中
传说|Legend|伝説
团队首领|Team boss|チームボス
熔岩巨龙|Lava Dragon|溶岩竜
霜晶巨龙|Frost Dragon|氷晶竜
幽影巨龙|Shadow Dragon|影竜
本周击败 # 位|$1 defeated this week|今週$1体撃破
暂停招募|Recruiting paused|募集休止中
本周不可加入|Unavailable this week|今週は加入不可
加入|Join|加入
最多 # 人，默认开放加入。会长可以暂停招募、管理成员和转让会长。|Up to $1 members. Open by default. Leaders can pause recruitment, manage members and transfer leadership.|上限$1人で初期設定は募集中です。リーダーは募集休止・メンバー管理・権限移譲ができます。
每人每周七张挑战卷，每卷一次。每道题由服务器逐步核验，正确填满即可造成伤害，零失误额外 +20。离开后可续局，周一 00:00 截止。|Seven single-use tickets per week. Each move is verified. Finish to deal damage, with +20 for no mistakes. Resume until Monday 00:00.|週7枚、各1回。各手を検証し、完走でダメージ、ノーミスでさらに20加算します。月曜0時まで再開できます。
每位首领有 600 点生命，溢出伤害带入下一战。每点伤害积累 1 点公会经验，跨周保留。首次升级需要 500 点，之后每级多需 250 点。公会在 2、5、10、20 级晋升白银、黄金、钻石、传说。|Each boss has 600 HP. Excess damage carries over. Each damage point adds one permanent guild XP. Level two needs 500 XP, then 250 more per level. Silver, Gold, Diamond and Legend unlock at levels 2, 5, 10 and 20.|ボスは各600HPで超過分は次へ繰り越します。1ダメージで永続ギルド経験値1を獲得します。初回500、以後250ずつ増加します。レベル2・5・10・20で銀・金・ダイヤ・伝説に昇格します。
首次开卷锁定本周出战公会，退出后贡献留在原公会。违规成绩撤销后重新计算伤害、等级和荣誉。|The first ticket locks your guild for the week. Contributions stay after leaving. Revocations recalculate damage, levels and honors.|最初の挑戦で今週の所属が確定します。脱退後も貢献は残ります。取消時はダメージ・レベル・称号を再計算します。
各公会取前五人的伤害之和，同分并列。展示前 30 名和本公会。|Top five damage totals count. Ties share rank. Shows top 30 and your guild.|上位5人のダメージ合計で同点は同順位です。上位30と自分のギルドを表示します。
# 人出战|$1 fighters|$1人参加
成员贡献榜|Member rankings|貢献順位
本周伤害|Weekly damage|今週のダメージ
累计贡献|Total contribution|累計貢献
会长|Leader|リーダー
卷|Tickets|挑戦券
已离会|Left guild|脱退済み
第 # 卷|Ticket $1|第$1券
基础伤害 #|Base damage $1|基本ダメージ $1
零失误 +20|Perfect +20|ノーミス +20
已锁定|Locked|固定
出战|Fight|出撃
公会经验|Guild XP|ギルド経験値
招募中|Recruiting|募集中
邀请|Invite|招待
管理|Manage|管理
离会|Leave|脱退
团队伤害|Team damage|チームダメージ
我的伤害|My damage|自分のダメージ
剩余挑战卷|Tickets left|残り挑戦券
远征挑战卷|Expedition tickets|遠征挑戦券
任选一卷，# 截止。解完整盘即可合击，溢出伤害带入下一战。|Pick a ticket by $1. Finish the board to attack. Excess damage carries over.|$1までに券を選びます。全盤クリアで攻撃し、超過分は次へ繰り越します。
远征战报|Battle log|戦報
通过第 # 卷，造成 # 点伤害|Ticket $1 cleared for $2 damage|第$1券クリア、$2ダメージ
还没有人出战，来打响第一击吧。|Strike first!|最初の一撃を放とう！
专属荣誉|Guild honors|限定称号
前往荣誉墙佩戴|Equip on honor wall|称号一覧で装備
本周已代表「#」出战。可以加入其他公会，下周一再为新公会出战。|You fought for $1 this week. Join another guild now and fight for it next Monday.|今週は「$1」で参加済みです。移籍後は次の月曜から出撃できます。
退出公会？|Leave guild?|脱退しますか？
历史贡献留在原公会。本周已开卷则不能为另一公会出战。|Contributions remain. Once you start a ticket you cannot fight for another guild this week.|貢献は残ります。挑戦済みなら今週は他のギルドで出撃できません。
公会管理|Manage guild|ギルド管理
重新开放招募|Resume recruiting|募集再開
转让|Transfer|移譲
解散公会|Disband guild|解散
会长退出前需先转让会长。|Transfer leadership before leaving.|脱退前にリーダーを交代してください。
邀请伙伴|Invite allies|仲間を招待
当前暂停招募，请先重新开放。|Resume recruitment first.|先に募集を再開してください。
复制链接给伙伴，登录后可直接找到本公会。|Share this link to find the guild after sign-in.|リンクを共有するとログイン後にギルドを開けます。
复制邀请链接|Copy invite|招待をコピー
邀请链接已复制|Invite copied|招待をコピーしました
解完整盘造成 # 点伤害，零失误再加 20 点。正确填数锁定，可使用笔记与自动候选。离开后可继续。|Solve for $1 damage, plus 20 if flawless. Correct digits lock. Notes and auto candidates are allowed. Resume later.|完走で$1ダメージ、ノーミスでさらに20加算。正解は固定され、メモと自動候補を使用できます。後で再開できます。
首次出战后本周只能代表「#」。|Your first fight locks you to $1 this week.|初出撃で今週は「$1」に固定されます。
开始出战|Start battle|出撃開始
转让会长给|Transfer leadership to|リーダーを移譲
该成员本周不能重新加入，已获得的贡献保留。|This member cannot rejoin this week. Contributions remain.|今週は再加入できません。貢献は残ります。
转让后你将失去管理权限。|You will lose management access.|管理権限を失います。
确认操作|Confirm|確認
操作不可恢复，名称不可复用。请输入「#」确认。|This cannot be undone. The name cannot be reused. Enter “$1” to confirm.|取消や名前の再利用はできません。「$1」を入力してください。
确认解散|Confirm disband|解散を確定
公会升至 Lv.|Guild reached Lv.|ギルド昇格 Lv.
首领已击败！新的巨龙出现了|Boss defeated! A new dragon appears.|ボス撃破！新たな竜が出現しました。
公会信息已更新|Guild updated|ギルド更新済み
加入「|Join |加入\x20
组建你的远征队|Form your expedition|遠征隊を作成
每周七张挑战卷，合力击败巨龙、升级公会，争夺公会周赛荣誉。|Seven tickets each week. Defeat dragons together, level up and earn weekly honors.|毎週7枚の挑戦券で竜を倒し、ギルドを育てて週間の栄誉を競います。
暂时无法载入公会|Guild unavailable|ギルドを読み込めません
最后一格、唯一候选和唯一位置练习中，无错且未看提示的比例。|Share of last cell, naked single and hidden single drills solved without mistakes or hints.|最後のマス・裸のシングル・隠れシングル練習のミスやヒントなしの割合です。
其余七种技巧练习中，无错且未看提示的比例。|Share of the other seven techniques solved without mistakes or hints.|他の7技法でミスやヒントなしの割合です。
每日赛每格平均 10 秒以内得 100 分，更慢时按反比计分。含罚时，各局取平均。|Daily races score 100 at 10 seconds per cell or faster, then scale inversely. Includes penalties and averages across races.|デイリーは1マス10秒以内で100点、以後は反比例します。罰秒込みの各試合の平均です。
所有计入统计的作答中，正确操作所占的比例。|Correct moves as a share of all attempts.|全回答中の正解率です。
完成时没有使用提示或讲解的对局比例。|Games finished without hints or explanations.|ヒントや解説なしで完了した割合です。
全程没有答错的对局比例。|Games without errors.|ミスなしの割合です。
获得于|Earned on|獲得日
当前进度|Progress|進捗
恢复等级称号|Restore level title|レベル称号に戻す
佩戴此称号|Equip title|称号を装備
去挑战|Challenge|挑戦
登录积累荣誉|Sign in to earn honors|ログインして称号を獲得
称号已更新|Title updated|称号を変更しました
枚|honors|個
佩戴中|Equipped|装備中
这里暂时没有荣誉|No honors yet|称号はありません
最近|Latest|最近
局|games|局
仅统计最近 100 局有效计奖记录。横线表示缺少样本，不参与连线，满分 100。|Last 100 eligible games. A dash means no sample and no line. Maximum 100.|直近100局の報酬対象を集計します。横線はサンプルなしで線を結びません。満点は100です。
游客档案|Guest profile|ゲスト情報
累计|Total|累計
升到下一级还需 # XP。#永久经验跨季保留，撤销成绩会同步调整。|$1 XP to next level. $2XP carries over between seasons and adjusts for revoked results.|次まで$1 XP。$2経験値はシーズンを越えて保持し、取消時に調整します。
仅有效计奖记录可获得经验，荣誉墙里的成长里程碑只解锁称号。|Only eligible games earn XP. Honor milestones unlock titles only.|報酬対象の対局のみ経験値が入り、節目では称号のみ解放します。
解锁「|Unlock |解放\x20
等级称号已集齐。|All level titles earned.|レベル称号をすべて獲得しました。
每日赛完赛|Daily finish|デイリー完走
完成一场在线计奖对局，开启第一篇日志。|Complete an eligible online game to start your log.|オンラインで報酬対象の対局を終えると記録が始まります。
赛季结束后，这里会保存你的战绩。|Your results appear here after each season.|終了後に成績がここに残ります。
登录后开始积累永久经验、解锁荣誉并记录个人能力。游客存档仍保存在本机。|Sign in for permanent XP, honors and skill records. Guest progress stays on this device.|ログインで経験値・称号・能力を記録します。ゲストデータは端末に残ります。
纠错|Correct mistake|訂正
已达成|Achieved|達成
这一步不符合指定技巧。请重新观察，或打开推理提示。|This move does not use the requested technique. Look again.|指定技法ではありません。再確認しましょう。
这一步不成立，请重新检查候选。|Invalid move. Check candidates.|成立しません。候補を確認しましょう。
选定下方数字，连续点击空格进行标记，再点同格取消。|Select a digit below and tap blanks to toggle notes.|下の数字を選んで空きマスで連続メモします。
未归类，不计技巧分|Unclassified · no skill points|未分類・技法得点なし
选择要排除的格子与候选数。|Select a cell and candidate to eliminate.|削除するマスと候補を選択します。
选择能确定的格子并填数。|Select a cell you can solve and fill it.|確定できるマスに入力します。
直接填数或排除候选。系统会识别你的技巧。排除成功后，同一步能证明的候选也会一并移除。|Enter a digit or eliminate a candidate. We identify your technique and apply all eliminations justified by the same proof.|数字を入力するか候補を削除します。技法を判定し、同じ根拠で消せる候補も削除します。
查看进度|Progress|進捗を見る
再练一道新题|Try a fresh puzzle|新問に挑戦
层通关！|floor cleared!|階クリア！
独立考验通过|Solo test passed|自力テスト合格
跟练完成|Guided drill complete|ガイド完了
再独立试一次|Try solo again|自力で再挑戦
提示 # 次。独立识别 # 步#。#|Hints $1. Found $2 steps unaided$3. $4|ヒント$1回。自力発見$2手$3。$4
，用到|, using |、使用\x20
达成额外目标，解锁「|Bonus goal met. Unlocked |追加目標達成。解放\x20
额外目标未达成，仍可继续攀登。|Bonus goal missed. You can keep climbing.|追加目標未達。登り続けられます。
查看技巧成长树|Skill tree|技法ツリー
标准解法|Standard solution|標準解法
暂时无法继续|Cannot continue yet|現在続けられません
出题中心|Puzzle lab|出題センター
题目 #|Puzzle $1|問題 $1
专项复盘|Drill review|練習の振り返り
推理路径|Reasoning path|推理手順
专项考验|Skill test|技法テスト
精英|Elite|エリート
首领|Boss|ボス
普通|Normal|通常
晋级考验|Promotion test|昇格試験
独立完成一项|Solve one unaided|一つ自力で完了
薄弱项强化|Focus on weaknesses|弱点強化
登录登塔|Sign in to climb|ログインして登る
完成晋级考验|Pass promotion test|昇格試験に合格
迎战|Face|挑戦
#层|Floor $1|$1階
已记录|Recorded|記録済み
连续独立推理 5 步，解锁「连击先锋」|Find five moves unaided in a row for Combo Pioneer|連続5手自力で連撃の先駆者を解放
独立使用 3 种技巧，含排除，解锁「破阵贤者」|Use three techniques unaided including elimination for Formation Sage|削除を含む3技法を自力で使い陣形の賢者を解放
层数达标|Floor reached|階数達成
通过第|Clear floor |クリア\x20
技巧达标|Skill reached|技法達成
从下列技巧中任选一项，首答正确且不使用提示。|Pick any technique and pass on the first try without hints.|いずれかの技法でヒントなしの一発正解を目指します。
熟悉|Familiar|理解
熟练|Proficient|熟練
精通|Master|達人
首次独立发现|First solo find|初の自力発見
继续考验|Continue test|テスト続行
# 层|Floor $1|$1階
最近 30 场复盘|Last 30 reviews|直近30局の振り返り
回放|Replay|再生
通关后在这里回看每一步。|Review each step here after clearing.|クリア後にここで各手順を確認できます。
里程碑奖励|Milestones|節目の報酬
精英连击|Elite combo|エリート連撃
首领破阵|Boss breaker|ボス突破
攀登指南|Tower guide|塔のガイド
每 10 层挑战精英，每 50 层迎战首领。前 40 层每十层晋级一次，第 41 层起进入魔鬼难度。精英与首领优先分配推理成本最高的未见题。精英层连续独立推理 5 步、首领层独立运用至少 3 种技巧且包含排除，可额外解锁称号。|Elite every 10 floors, boss every 50. Difficulty rises every ten floors to Extreme on 41. Elite and boss floors prioritize the hardest unseen puzzles. Earn titles with five consecutive independent elite moves or three solo boss techniques including elimination.|10階ごとにエリート、50階ごとにボスが登場します。10階ごとに難しくなり41階から最高難度です。未挑戦で推理量の多い問題を優先します。エリートで自力5連続、ボスで削除を含む自力3技法で称号を獲得します。
晋级依次要求独立掌握基础填数、唯一位置、区块或数对，以及高级推理组中的一项。可做专项考验补齐。|Promotion requires basic placement, hidden singles, locked candidates or pairs, then one advanced technique. Skill tests can fill gaps.|昇格には基本入力、隠れシングル、ロック候補かペア、上級技法の一つを順に自力習得します。個別テストで補えます。
同一技巧每盘最多记一次独立发现，+25 分。独立专项通过 +15 分，含技巧学院的独立计奖练习，专项最高计 50 分。达到 1、30、60、100 分依次升级。通关 50 层且十项精通可成为数独大师。|Each technique earns 25 points once per board for solo discovery. Solo drills including eligible academy drills earn 15, capped at 50. Advance at 1, 30, 60 and 100. Master all ten and clear floor 50 to become a Sudoku Master.|各技法の自力発見は1局1回25点。学院を含む対象の自力練習は15点で上限50点です。1・30・60・100点で昇格します。50階クリアと全10技法の習得で数独マスターです。
每 10 层精英|Elite every 10 floors|10階ごとにエリート
每 50 层首领|Boss every 50 floors|50階ごとにボス
解锁十项技巧，挑战更高楼层。|Unlock ten techniques to climb higher.|10技法を解放して上を目指しましょう。
密码长度为 8–128 位|Use 8–128 characters for your password.|パスワードは8〜128文字で入力してください。
请求过于频繁，请稍后重试|Too many requests. Try again later.|しばらく待ってから再試行してください。
每日赛已暂停|Daily race paused.|デイリーは休止中です。
已跨日，请回大厅刷新|A new day has begun. Refresh the lobby.|日付が変わりました。ロビーを更新してください。
进度已变更，请刷新同步|Progress changed. Refresh to sync.|進行状況が変わりました。更新して同期してください。
无效填数|Invalid digit|入力できない数字です
无效操作|Invalid action|無効な操作です
未知操作|Unknown action|不明な操作です
请求方法错误|Invalid request method|リクエスト方式が無効です
请求过大|Request too large|データが大きすぎます
请求格式错误|Invalid request format|リクエスト形式が無効です
不允许跨站操作|Cross-site request blocked|外部サイトからの操作はできません
无效请求|Invalid request|無効なリクエストです
接口不存在|Endpoint unavailable|接続先が見つかりません
请检查重置密钥|Check your reset key.|再設定キーを確認してください。
玩家名限 2–16 个汉字、字母、数字或下划线|Use 2–16 letters, Chinese characters, digits or underscores.|名前は漢字・英字・数字・下線の2〜16文字です。
验证失败|Verification failed|認証できませんでした
玩家名或密码有误|Incorrect name or password|名前またはパスワードが違います
账号已停用|Account disabled|アカウントは停止中です
账号状态已变化，请重新登录|Account changed. Sign in again.|アカウントが変更されました。再ログインしてください。
当前密码有误|Incorrect current password|現在のパスワードが違います
请选择账号|Choose an account|アカウントを選択してください
新密码不能与旧密码相同|Use a different password.|別のパスワードを設定してください。
需要动态验证码|Enter a one-time code|認証コードを入力してください
修改密码，全部设备已退出|Password changed. All devices signed out.|パスワードを変更し、全端末からログアウトしました。
请选择荣誉|Select an honor|称号を選択してください
存档格式无效|Invalid save format|保存形式が無効です
提交的奖励记录过多|Too many reward records|報酬記録が多すぎます
另一设备已更新存档，请返回大厅选择版本|Save changed on another device. Choose a version in the lobby.|別の端末で更新されました。ロビーで保存データを選んでください。
旧版存档仅同步进度，请刷新游戏页面|Old saves sync progress only. Reload the game.|旧データは進捗のみ同期します。再読み込みしてください。
页面不存在|Page not found|ページがありません
服务暂时不可用|Service temporarily unavailable|現在サービスを利用できません
分秒必争|Against the Clock|時間との勝負
需要运营权限|Operator access required|運営権限が必要です
至|to|〜
本次未通过赛季核验|Season verification failed|シーズン検証に失敗しました
本季该题已计奖|Already rewarded this season|今季は獲得済みです
今日计奖次数已满|Daily reward limit reached|本日の報酬上限に達しました
辅助完成|Assisted clear|ヒントあり
无错完成|Flawless clear|ノーミスクリア
任务达成|Mission complete|ミッション達成
晋升|Promoted|昇格
无效头像|Invalid avatar|無効なアバターです
兑换配置已更新，请刷新|Offers changed. Refresh the page.|交換内容が変わりました。更新してください。
星币不足|Not enough stars|スターが足りません
营地旗帜|Camp banner|キャンプの旗
兑换头像|Avatar exchange|アバター交換
日期或活动已变化，请刷新|Date or event changed. Refresh the page.|日付またはイベントが変わりました。更新してください。
连签第|Streak day|連続ログイン日数
内容已失效，请刷新|No longer available. Refresh the page.|期限が切れました。更新してください。
邮件|Mail|メール
不在活动期内或尚未完成目标|Event inactive or goal incomplete|期間外または目標未達です
活动|Event|イベント
内容已更新或过期|Content changed or expired|内容が更新されたか期限切れです
配置已更新，请刷新|Settings changed. Refresh the page.|設定が変わりました。更新してください。
拒绝访问|Access denied|アクセスできません
需要对应的运营权限|Insufficient permissions|操作権限がありません
权限已变化，请刷新重试|Permissions changed. Refresh and retry.|権限が変わりました。更新してください。
其他系统|Other OS|その他のOS
其他浏览器|Other browser|その他のブラウザー
验证失败次数过多，请 5 分钟后重试|Too many failed attempts. Wait 5 minutes.|失敗回数が上限に達しました。5分後に再試行してください。
请输入动态验证码或恢复码|Enter an authenticator or recovery code.|認証コードまたは復旧コードを入力してください。
已使用恢复码，双重验证已关闭|Recovery code used. Two-factor authentication disabled.|復旧コードを使用し、二要素認証を解除しました。
验证码无效或已使用，请等待下一组|Invalid or used code. Wait for a new one.|コードが無効です。次のコードをお待ちください。
账号或重置密钥无效|Invalid account or reset key|アカウントまたは再設定キーが無効です
已通过密钥重置密码|Password reset using a key|キーでパスワードを再設定しました
已启用双重验证|Two-factor authentication enabled|二要素認証を有効にしました
绑定请求已失效|Setup request expired|設定の有効期限が切れました
动态验证码不正确|Incorrect code|認証コードが違います
请使用新的动态验证码|Use a fresh code|新しい認証コードを使ってください
已关闭双重验证|Two-factor authentication disabled|二要素認証を解除しました
设备已下线|Device signed out|端末をログアウトしました
移除其他设备|Remove other devices|他の端末を削除
未知请求|Unknown request|不明なリクエスト
操作无效|Invalid action|無効な操作です
名片未公开或玩家不存在|Private profile or player not found|プロフィール非公開またはプレイヤー不明です
分享已失效|Share expired|共有期限が切れました
无法进入该场比赛|Unable to enter match|試合に参加できません
比赛已经截止|Entries closed|受付終了
请先进入竞技场开局|Start in the arena first|先にアリーナで開始してください
进度已变化，请重新同步|Progress changed. Sync again.|進捗が変わりました。再同期してください。
请选择其他玩家|Choose another player|別のプレイヤーを選んでください
无法发送或申请已存在|Request failed or already sent|申請できないか送信済みです
待处理申请已达上限|Request limit reached|申請上限に達しました
没有待确认的申请|No pending requests|未処理の申請はありません
关系已变更|Relationship changed|フレンド状態が変わりました
仅可邀请好友|Only friends can be invited|招待はフレンド限定です
双方已有待处理对战|Match already pending|対戦待ちです
邀请已变化或无权限|Invitation changed or access denied|招待が変更されたか権限がありません
找不到该场成绩|Result not found|成績がありません
请先公开名片并完成比赛|Make your profile public and finish a match first.|プロフィールを公開して試合を完了してください。
对局已更新，请重新同步|Match changed. Sync again.|対戦状況が変わりました。再同期してください。
实时连接过多|Too many live connections|同時接続数が上限です
同步战况失败|Failed to sync match|対戦の同期に失敗しました
场次 #|Match $1|試合 $1
胜|Win|勝利
负|Loss|敗北
平|Draw|引き分け
排位分|Rating|レート
实时竞技调度失败|Match scheduling failed|マッチングに失敗しました
本轮尚未开始或已截止|Round not active|開催時間外です
已有对局或正在匹配|Already playing or queued|対戦中または待機中です
未知队列|Invalid queue|不明な待機列
场次无效|Invalid match|無効な試合
报名已截止或满员|Registration closed or full|受付終了または満員です
已完赛，请等待结算|Finished. Awaiting results.|終了しました。集計をお待ちください。
比赛已开始或已取消|Match started or canceled|開始済みまたは中止です
请检查公会名|Check the guild name|ギルド名を確認してください
公会已变化，请返回公会|Guild changed. Return to the guild page.|ギルドが変わりました。ギルド画面に戻ってください。
挑战卷已过期|Challenge expired|挑戦期限切れです
本周已代表其他公会出战|You played for another guild this week|今週は他のギルドで参加済みです
本场远征归属已变化|Expedition ownership changed|遠征の所属が変更されました
已有公会|Already in a guild|ギルドに加入済みです
公会名限 2 到 12 个汉字、字母、数字或下划线|Use 2–12 letters, Chinese characters, digits or underscores.|ギルド名は漢字・英字・数字・下線の2〜12文字です。
请选择纹章|Choose a crest|紋章を選択してください
公会名已被使用|Guild name taken|使用済みのギルド名です
该公会暂不招募|Guild closed to recruits|募集中ではありません
本周无法重新加入|Cannot rejoin this week|今週は再加入できません
公会已满|Guild full|満員です
创建|Create|作成
公会 #|Guild $1|ギルド $1
当前公会已变化|Guild changed|ギルドが変わりました
仅会长可操作|Leader only|リーダー専用
请先转让会长或解散公会|Transfer leadership or disband first|先にリーダーを交代するか解散してください
仍有其他成员，请先转让会长|Members remain. Transfer leadership first.|他のメンバーがいます。先にリーダーを交代してください。
请输入完整公会名确认|Enter the full guild name to confirm|ギルド名を正確に入力してください
请选择本公会其他成员|Choose another guild member|他のメンバーを選んでください
这条错题没有可核验的对局，可继续练习，本题不计奖|No verifiable match. Practice only, no rewards.|検証可能な対局がないため練習のみです。
此进度缺少服务端步骤，可继续玩，重新开局后计奖|Server steps missing. Keep playing or restart for rewards.|手順の記録が不足しています。報酬には再スタートが必要です。
生成题目失败，请换题|Generation failed. Try another puzzle.|作成に失敗しました。別の問題を選んでください。
找不到本局|Game not found|対局がありません
对局进度已变化，请刷新同步|Progress changed. Refresh to sync.|進捗が変わりました。更新して同期してください。
关联对局已撤销，本题仅练习|Linked game revoked. Practice only.|関連対局が取り消されたため練習のみです。
请填写 4 至 300 字复核说明|Describe your appeal in 4–300 characters|再審査理由を4〜300文字で入力してください
对局状态已变化，请刷新|Match changed. Refresh the page.|対局が変わりました。更新してください。
这条申请已提交|Appeal already submitted|申請済みです
没有此对局|Game not found|対局が見つかりません
该对局已处理，请刷新|Already processed. Refresh the page.|処理済みです。更新してください。
请先通过技巧考验|Pass the skill test first|先に技法テストに合格してください
层数已更新，请返回塔楼|Floor changed. Return to the tower.|階が変わりました。塔に戻ってください。
当前没有未见过的在架题，请稍后重试或联系运营补题|No new puzzles available. Try later or contact support.|未挑戦の問題がありません。後で再試行するか運営にご連絡ください。
专项题目已变化|Skill puzzle changed|練習問題が変わりました
没有找到本局|Game not found|対局が見つかりません
尚未通关|Not yet cleared|未クリアです
当前无法给出完整证明，请从其他区域入手|No full proof yet. Try another area.|まだ証明できません。他の範囲を確認しましょう。
结账响应无效|Invalid checkout response|決済応答が無効です
支付明细不匹配|Payment details do not match|決済内容が一致しません
未开放|Unavailable|現在利用できません
签名过期|Signature expired|署名の期限切れです
签名无效|Invalid signature|署名が無効です
等待订单绑定|Waiting for order link|注文の連携待ちです
#还可填 #。按行、列、宫重新核对，不能只凭笔记排除数字。|$1 still allows $2. Check the row, column and box again. Notes alone cannot rule out a digit.|$1の候補は$2です。メモだけで判断せず、行・列・ブロックを再確認しましょう。
#还可填 #。你的标记与行、列、宫的检查结果一致。|$1 still allows $2. Your notes match the row, column and box checks.|$1の候補は$2です。メモは行・列・ブロックの確認結果と一致します。
网络连接失败，请重试|Connection failed. Try again.|接続できません。再試行してください。
退出后本场判负，确定弃赛？|Leaving counts as a loss. Forfeit this match?|退出すると敗北になります。棄権しますか？
使用 # 星币兑换并佩戴「#」？|Spend $1 stars and equip $2?|$1スターで「$2」を交換して装備しますか？
第 # / # 阶|Tier $1 of $2|第$1段階（全$2段階）
独立发现 # / # 次|Found unaided $1 of $2|自力発見 $1 / $2回
印章 # / 5|Seals $1 / 5|印章 $1 / 5
通关远征 # 关|Clear $1 quest levels|遠征を$1面クリア
完成自由挑战 # 题|Clear $1 free puzzles|自由挑戦を$1問クリア
完成技巧练习 # 题|Complete $1 drills|技法練習を$1問完了
完成错题复习 # 题|Review $1 mistakes|間違いを$1問復習
# 秒内完赛|Finish within $1 seconds|$1秒以内に完走
累计完赛 # 次|Finish $1 races|累計$1回完走
零错误完赛 # 次|Finish $1 races without mistakes|ノーミスで$1回完走
连续完赛 # 天|Finish on $1 consecutive days|$1日連続完走
专家或魔鬼完赛 # 次|Finish $1 Expert or Extreme races|上級か魔王で$1回完走
第 # 层|Floor $1|第$1階
原题|Original|元問題
初登云阶|First ascent|雲への一歩
精英挑战者|Elite Challenger|精鋭挑戦者
星塔先锋|Tower Pioneer|星塔の先駆者
破境大师|Limit Breaker|限界突破の達人
云端领主|Cloud Lord|雲の領主
天穹传说|Sky Legend|天空の伝説
连击先锋|Combo Pioneer|連撃の先駆者
破阵贤者|Formation Sage|陣形の賢者
勤学之星|Study Star|学びの星
温故达人|Review Master|復習の達人
常驻冒险家|Veteran Adventurer|常連冒険者
远征斥候|Quest Scout|遠征斥候
破晓猎手|Dawn Hunter|暁の狩人
远征之刃|Quest Blade|遠征の刃
巅峰战团|Elite Squad|頂点の戦団
冒险日志|Adventure log|冒険記録
近期计奖对局|Recent rewarded games|最近の報酬対象対局
# / 3 轮完赛|$1 of 3 rounds finished|全3回中$1回完走
# / # 人|$1 of $2 players|$1 / $2人
#/# 人|$1 of $2 players|$1 / $2人
首通 +# 金币|First clear +$1 coins|初回 +$1コイン
独立检验 1/2|Solo test 1/2|自力確認 1/2
/3 档|/3 stages|/3段階
还需在#或更高阶段连续答对 # 题|Pass $2 puzzles in a row at $1 or higher.|$1以上であと$2問連続正解しましょう。
击败了#史莱姆！|Defeated the $1 Slime!|$1スライムを撃破！
首通奖励 +# 金币|First clear bonus +$1 coins|初回報酬 +$1コイン
远征第 # 关|Quest level $1|遠征ステージ$1
通关第 # 关后解锁|Clear level $1 to unlock|ステージ$1で解放
继续第 # 步|Resume at step $1|手順$1から再開
# 挑战成功！|$1 cleared!|$1 クリア！
# 行|Row $1|$1行
已解锁#|Unlocked $1|$1解放
第 # 关，#，#|Level $1, $2, $3|ステージ$1、$2、$3
1 题|1 puzzle|1問
1 步|1 step|1手
1 天后|In 1 day|1日後
1 小时后|In 1 hour|1時間後
1 分钟后|In 1 minute|1分後
连签第 # 天|Check-in day $1|連続ログイン$1日目
# 步排除|$1 eliminations|候補削除$1回
麦浪坡|Wheat Hill|麦の丘
白帆渡口|White Sail Ferry|白帆の渡し
蜂蜜营地|Honey Camp|蜂蜜の野営地
东岸哨塔|East Watch|東岸の見張り台
双桥溪畔|Twin Bridges|双橋の川辺
古树岗|Old Tree Ridge|古木の丘
牧歌山道|Shepherd Trail|牧歌の山道
云雀吊桥|Skylark Bridge|雲雀の吊り橋
风语堡|Windwhisper Keep|風語りの城
蕨叶小径|Fern Path|シダの小道
萤火河湾|Firefly Bend|蛍の川辺
树根桥|Root Bridge|根の橋
松针谷|Pine Valley|松葉の谷
林中木屋|Woodland Cabin|森の小屋
翡翠水潭|Jade Pool|翡翠の池
狐狸隘口|Fox Pass|狐の峠
巨杉台地|Sequoia Heights|巨杉の台地
绿荫望台|Canopy Lookout|緑陰の展望台
森灵堡|Forest Keep|森霊の城
雾港|Mist Harbor|霧の港
低语涧|Whisper Brook|ささやきの沢
冰晶台|Ice Terrace|氷晶の台地
碎石小径|Gravel Lane|砂利道
雪松岗|Cedar Ridge|杉の丘
冷月汀|Moonlit Shore|月影の岸
雾中林道|Fogwood Trail|霧の林道
北风隘口|Northwind Pass|北風峠
霜桥|Frost Bridge|霜の橋
云雾堡|Mist Keep|雲霧の城
落日坡|Sunset Hill|夕日の丘
琥珀渡口|Amber Ferry|琥珀の渡し
赤岩小径|Red Rock Trail|赤岩の道
金枫台|Maple Terrace|金楓の台地
岩火山口|Lava Pass|溶岩の峠
余晖桥|Afterglow Bridge|残照の橋
长风岗|Windy Ridge|長風の丘
暮色谷|Twilight Vale|黄昏の谷
星火哨站|Spark Watch|火花の番所
晚霞堡|Sunset Keep|夕焼けの城
云下小径|Cloud Path|雲下の小道
星晶湖|Starlit Lake|星晶湖
天河渡口|Milky Way Ferry|天の川の渡し
浮光台|Shimmer Terrace|浮光の台地
云上阶梯|Sky Stairs|雲上の階段
飞羽岗|Feather Ridge|飛羽の丘
银翼哨塔|Silver Wing Watch|銀翼の見張り台
晨星花园|Morning Star Garden|明星の庭
虹光之桥|Rainbow Bridge|虹の橋
苍穹堡|Sky Keep|天空の城
当前为单机版|Offline edition|オフライン版
已跨日，这次记录未计奖|New day. No reward for this result.|日付が変わったため今回の報酬はありません。
已通关 # 层|$1 floors cleared|$1階クリア済み
待处理 #|Pending $1|保留中 $1
本关|This level|このステージ
距离|Remaining|残り
# 或更高|$1 or higher|$1以上
# 个位置|$1 positions|$1か所
# 格|$1 cells|$1マス
# / 50 关|$1 / 50 levels|$1 / 50面
# / 3 档|$1 / 3 stages|$1 / 3段階
已完成 # 关|$1 cleared|$1面クリア
#，#，已完成 # 关|$1, $2, $3 cleared|$1、$2、$3面クリア
# 关后解锁|Unlock after $1|$1クリア後に解放
还剩 # 格|$1 cells left|残り$1マス
剩余 # 格|$1 left|残り$1マス
# 秒|$1 seconds|$1秒
的智能教练|’s coach|のコーチ
数独远征 · Sudoku Quest|Sudoku Quest|数独遠征
设置|Settings|設定
自由选择难度|Choose any difficulty|難易度を自由に選択
选择难度|Choose difficulty|難易度選択
提示范围|Hint focus|ヒントの範囲
填写答案|Enter answer|回答入力
选一个数字，连续点格子添加或取消标记|Select a digit and tap cells to toggle notes.|数字を選び、マスを続けてタップしてメモを切り替えます。
同时编辑多个格子的笔记|Edit notes in multiple cells|複数マスのメモを同時編集
按行、列、宫自动计算候选数 (A)|Calculate candidates by row, column and box (A)|行・列・ブロックから候補を自動計算 (A)
分步推理|Step-by-step reasoning|推理の手順
每次答对后，自动分析更新后的棋盘|Analyze the board after each correct move|正解ごとに更新した盤面を自動分析
步骤回放|Replay moves|手順再生
跳转到解题步骤|Jump to step|手順に移動
选择变体|Choose variant|種類を選択
选择复盘步骤|Choose replay step|再生手順を選択
六项能力分数，可点选指标查看依据|Six skill scores. Select a metric for details.|6項目の能力。指標を選ぶと根拠を確認できます。
完成计奖对局|Rewarded games completed|報酬対象の対局完了
远征计奖|Rewarded quests|報酬対象の遠征
自由挑战计奖|Rewarded free play|報酬対象の自由挑戦
技巧练习计奖|Rewarded drills|報酬対象の技法練習
错题复习计奖|Rewarded reviews|報酬対象の復習
有计奖对局的天数|Days with rewarded games|報酬対象の対局がある日数
永久等级|Lifetime level|永続レベル
完成公会远征|Guild expeditions completed|ギルド遠征の完了
参与公会击败首领|Guild boss victories with your help|ギルドのボス撃破に参加
累计远征伤害|Total expedition damage|累計遠征ダメージ
贡献过伤害的公会结算时进入前三，至少两人贡献且击败首领，达标周数|Weeks in a top-three guild where you and at least one other member dealt damage and defeated a boss|自分を含む2人以上がダメージを与えボスを倒し、ギルドが上位3位に入った週数
无尽之塔通关层数|Tower floors cleared|塔のクリア階数
精英层连续独立推理 5 步，达标局数|Elite games with five consecutive independent moves|エリート階で5手連続自力で解いた対局数
首领层独立运用 3 种技巧，包含候选排除，达标局数|Boss games with three unaided techniques including elimination|ボス階で削除を含む3技法を自力で使った対局数
搜索公会名|Find guild by name|ギルド名で検索
公会名|Guild name|ギルド名
2 到 12 个字|2–12 characters|2〜12文字
新公会名|New guild name|新ギルド名
纹章 #|Crest $1|紋章 $1
筛选技巧|Filter techniques|技法を絞り込み
筛选进度|Filter progress|進捗を絞り込み
练习阶段|Practice stage|練習段階
数独棋盘|Sudoku board|数独盤
竞速棋盘|Race board|レース盤面
推理步骤|Reasoning steps|推理手順
攀登|Climb|登る
2 至 12 个字|2–12 characters|2〜12文字
正确填入 # 格|Fill $1 cells|$1マス正解
提示 # 格|Hints on $1 cells|ヒント $1マス
提示 1 格|Hint on 1 cell|ヒント 1マス
1 封|1 message|1通
看#的绿格。排除 #，金格不能与它们重复。暂时还剩 # 种可能。|The green cells in $1 rule out $2 in the gold cell. $3 candidates remain.|$1の緑のマスと重複できないので金色のマスから$2を除きます。残りは$3種類です。
先看#，还有 # 个空格。重点看#的金格，行、列、宫合起来能排除 8 个数。|Start with $1, which has $2 blanks. Focus on $3. Its row, column and box rule out eight digits together.|$1の空きは$2マスです。金色の$3に注目しましょう。行・列・ブロックで合わせて8個の数字を除外できます。
掌握度 #。|Mastery $1.|習得度 $1。
推荐进入「#」阶段。|Try the $1 stage next.|次は「$1」がおすすめです。
已标记 #|Marked $1|$1を記入済み
# 次正确填数仅用 # 秒|$1 correct entries in $2 seconds|$2秒で$1マス正解
#/# 次连续正确填数间隔小于 180 毫秒|$1 of $2 correct entry intervals under 180 ms|連続正解の間隔が180ミリ秒未満の回数 $1 / $2
超过九成填数间隔集中在#毫秒附近（±12 毫秒）|Over 90% of entries spaced $1 ms apart (±12 ms)|入力間隔の90%以上が$1ミリ秒付近（±12ミリ秒）
一分钟内至少四题用时低于 0.7 秒|At least four puzzles under 0.7 seconds in one minute|1分間に0.7秒未満の問題が4問以上
#第#题 #|$1 puzzle $2 · $3|$1 第$2問・$3
继续 #|Resume $1|再開 $1
# 第 # 卷|$1 ticket $2|$1 第$2券
检查这个区域的空格所在的行、列和宫。|Check the rows, columns and boxes of the blanks in this area.|この範囲の空きマスの行・列・ブロックを確認します。
第 # 轮|Round $1|第$1回
第 # 战|Battle $1|第$1戦
第 # 层通关！|Floor $1 cleared!|第$1階クリア！
，用到#| using $1|、使用技法は$1
达成额外目标，解锁「#」。|Bonus objective met. Unlocked $1.|追加目標達成。「$1」を解放しました。
排除候选|Eliminate candidates|候補削除
错误 1 次|1 error|ミス 1回
错误 # 次。|Errors $1.|ミス$1回。
今日第 # 名|Today’s rank $1|本日第$1位
今日累计获得 # 积分、# 星币。|Today’s total is $1 points and $2 stars.|本日合計$1ポイント、$2スター獲得。
本步 +# XP|This move +$1 XP|この手 +$1 XP
造成 # 点伤害！|Dealt $1 damage!|$1ダメージ！
获得 # 公会经验。本周合力击败 # 位首领，当前首领剩余 # 点生命。|Gained $1 guild XP. Your guild defeated $2 bosses this week. The current boss has $3 HP left.|ギルド経験値$1を獲得。今週の討伐は$2体、現在のボスの残りHPは$3です。
第 # 轮成绩已计入本周排名。|Round $1 counts toward this week’s standings.|第$1回の成績が週間順位に反映されました。
错误 # 次。今日累计获得 # 积分、# 星币。#|Errors $1. Today’s total is $2 points and $3 stars. $4|ミス$1回。本日合計$2ポイント、$3スター獲得。$4
已从 # 格排除 #。继续找下一步。|Removed $2 from $1 cells. Find the next move.|$1マスから$2を削除しました。次の一手を探しましょう。
已从 1 格排除 #。继续找下一步。|Removed $1 from one cell. Find the next move.|1マスから$1を削除しました。次の一手を探しましょう。
已填入 #。继续找下一步。|Entered $1. Find the next move.|$1を入力しました。次の一手を探しましょう。
选中空格，按数字键直接填入数字。|Choose a blank and press a digit to fill it.|空きマスを選び、数字キーで入力します。
选中空格，按数字键直接排除候选。|Choose a blank and press a digit to remove that candidate.|空きマスを選び、数字キーで候補を消します。
按数字键排除候选。|Press a digit to remove that candidate.|数字キーで候補を消します。
按数字键填入数字。|Press a digit to enter it.|数字キーで入力します。
点选任意空格，再按数字键。当前要填入一个数字，也可以切换操作。|Select any blank and enter a digit. You can switch to elimination.|空きマスを選び数字を入力します。候補削除にも切り替えられます。
点选任意空格，再按数字键。当前要排除一个数字，也可以切换操作。|Select any blank and remove a candidate. You can switch to entry.|空きマスを選び候補を消します。入力にも切り替えられます。
排除哪个数字？|Which candidate can you remove?|どの候補を消せますか？
填入哪个数字？|Which digit goes here?|どの数字が入りますか？
排除 #。系统将自动识别推理。|Remove $1. Your technique will be identified automatically.|$1を削除します。技法は自動判定します。
填入 #。系统将自动识别推理。|Enter $1. Your technique will be identified automatically.|$1を入力します。技法は自動判定します。
排除 #。提交后选择推理依据。|Remove $1. Choose the reason after submitting.|$1を削除します。提出後に根拠を選びます。
填入 #。提交后选择推理依据。|Enter $1. Choose the reason after submitting.|$1を入力します。提出後に根拠を選びます。
# 已有 #，它与金格不能重复。再试一次。|$1 already contains $2. The gold cell cannot repeat it. Try again.|$1にはすでに$2があります。金色のマスと重複できません。再挑戦しましょう。
请在#内选一个空格。|Choose a blank in $1.|$1の空きマスを選んでください。
# 的同数挡住了这个位置。|The same digit in $1 rules out this position.|$1の同じ数字でこの位置は除外されます。
位置正确！还要找 # 格。|Correct! Find $1 more cells.|正解！あと$1マスを見つけましょう。
位置正确！还要找 1 格。|Correct! Find one more cell.|正解！あと1マスです。
检查这个空格是否还有候选 #，它是否受金格限制？|Does this blank still have candidate $1? Is it affected by the gold cells?|この空きマスにはまだ候補$1がありますか？金色のマスの制約を受けますか？
排除正确！再找 # 个同样受影响的格子。|Correct elimination! Find $1 more affected cells.|削除正解！同じ影響を受けるマスをあと$1個探しましょう。
排除正确！再找 1 个同样受影响的格子。|Correct! Find one more affected cell.|削除正解！同じ影響を受けるマスをあと1個探しましょう。
# 现在可以排除 #|You can now rule out $2 in $1|$1から$2を消せます
# 天后复习。|Review in $1 days.|$1日後に復習します。
暂时无法参赛|Cannot enter the race right now|現在参加できません`
