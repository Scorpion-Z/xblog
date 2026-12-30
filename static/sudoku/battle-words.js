import {words as t} from './global.js'

export const bosses=[
 [t('风暴狮鹫','Storm Griffin','嵐のグリフォン'),t('风羽','Plumes','風羽'),t('每完成一行，击落一枚风羽。风羽越少，护体旋风越弱。','Complete a row to knock away its plume and weaken the whirlwind.','行を完成させるたびに風羽が落ち、守りの旋風が弱まります。')],
 [t('荆棘树王','Thorn King','茨の樹王'),t('藤蔓','Vines','つる'),t('每完成一列，斩断对应的藤蔓，让阳光照进森林。','Complete columns to cut their vines and let sunlight into the forest.','列を完成させると対応するつるが切れ、森に光が差します。')],
 [t('霜脊巨龙','Frost Drake','霜の竜'),t('冰甲','Ice plates','氷鎧'),t('每完成一宫，击碎一片冰甲。九宫按从左到右、从上到下编号。','Complete a box to shatter its ice plate. Boxes run left to right, top to bottom.','ブロックを完成させると氷鎧が砕けます。左上から横に数えます。')],
 [t('熔心巨像','Magma Titan','溶岩の巨像'),t('火核','Embers','火核'),t('同一个数字的九个位置都填上，就能熄灭对应的火核。','Place all nine copies of a digit to extinguish its ember.','同じ数字を9か所すべてに入れると、対応する火核が消えます。')],
 [t('星环魔君','Astral Lord','星環の魔王'),t('星印','Seals','星印'),t('每完成一行、一列或一宫点亮一枚星印。累计 9、18、27 枚时依次击破三重星环。','Every row, column or box lights one seal. Break the three rings at 9, 18 and 27 seals.','行・列・ブロックを完成させると星印が灯ります。9、18、27個で星環を一つずつ壊します。')]
]
export const attacks={
 other:t('剑击','Slash','斬撃'),single:t('精准刺击','Pierce','一閃'),hidden:t('追踪箭','Seeker','追尾の矢'),last:t('破空斩','Wind cut','烈風斬'),
 point:t('聚光束','Sunbeam','集光'),claim:t('星锁','Starbind','星鎖'),pair:t('双重斩','Twin slash','双斬'),triple:t('三连刃','Tri-blade','三連刃'),
 fish:t('十字雷暴','Cross storm','十字雷'),wing:t('双翼回旋','Wing burst','双翼旋風'),trial:t('反转结界','Reversal','反転結界'),
 row:t('横扫','Sweep','横一閃'),column:t('落雷','Thunder','落雷'),box:t('爆裂','Nova','爆裂'),combo:t('连锁爆发','Chain burst','連鎖爆発'),
 break:t('破甲','Shatter','装甲破壊'),finish:t('终结一击','Final strike','とどめ')
}

export const breaks=[
 t('风羽击落','Plume down','風羽撃破'),t('斩断藤蔓','Vine cut','つる切断'),
 t('冰甲碎裂','Ice shattered','氷鎧破壊'),t('火核熄灭','Ember out','火核消滅'),t('星环击破','Ring broken','星環破壊')
]
export const objectives=[t('行','Row','行'),t('列','Column','列'),t('宫','Box','ブロック'),t('数字','Digit','数字')]
