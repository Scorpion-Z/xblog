import {words as t} from './global.js'
export const albumName=t('冒险伙伴','Companions','冒険仲間')
export const fruit=t('星果','Starfruit','星の実')
export const regions=[t('风语草原','Whispering Plains','風の草原'),t('翡翠森林','Emerald Forest','翡翠の森'),t('迷雾山谷','Misty Valley','霧の谷'),t('暮光高地','Twilight Heights','黄昏の高地'),t('天空之城','Sky Citadel','天空の城')]
export const friends=[
 [t('麦穗狐','Pip the Fox','麦のキツネ'),t('风刃','Gust','風刃'),t('唯一候选数','Naked single','裸のシングル'),t('喜欢追着风车的影子跑。','Chases the shadows of windmill sails.','風車の影を追いかけるのが大好き。')],
 [t('云羽鹰','Cloudwing','雲羽の鷹'),t('羽阵','Quillstorm','羽の嵐'),t('完成一行','Complete a row','行の完成'),t('曾在暴风里为迷路的骑士引航。','Once guided a lost knight through a storm.','嵐の中で迷子の騎士を導いた。')],
 [t('苔铃兔','Mossbell','苔鈴ウサギ'),t('叶旋','Leaf whirl','葉旋風'),t('唯一位置','Hidden single','隠れシングル'),t('耳朵一抖，落叶就会打着旋儿飞起来。','A flick of the ears sends leaves spinning.','耳を振ると落ち葉が舞い上がる。')],
 [t('花冠鹿','Bloomhart','花冠のシカ'),t('荆棘','Briar','茨の槍'),t('完成一列','Complete a column','列の完成'),t('角上开着森林里第一朵春花。','Carries the first bloom of spring on its antlers.','森で最初に咲く春の花を角に飾る。')],
 [t('雪团鸮','Snowcap','雪玉フクロウ'),t('霜星','Frost star','霜星'),t('最后一格','Last cell','最後のマス'),t('雾再浓，也认得回家的路。','Knows the way home through the thickest fog.','深い霧の中でも帰り道を知っている。')],
 [t('冰晶龙','Rime Drake','氷晶竜'),t('冰棱','Icicle','氷柱'),t('完成一宫','Complete a box','ブロックの完成'),t('紧张时会打喷嚏，喷出一串小冰花。','Sneezes snowflakes when nervous.','緊張するとくしゃみで雪の花を飛ばす。')],
 [t('炉火猫','Cinder Cat','炭火ネコ'),t('火种','Spark','火種'),t('区块排除','Pointing or claiming','ブロック相互作用'),t('总爱在锻造坊最暖的角落午睡。','Naps in the warmest corner of the forge.','鍛冶場の暖かい隅で昼寝する。')],
 [t('赤岩熊','Basalt Bear','赤岩グマ'),t('陨石','Meteor','隕石'),t('同时完成多个区域','Complete several units at once','複数のエリアを同時に完成'),t('捡来的石头都藏在桥底，只挑圆的。','Hides perfectly round pebbles under the bridge.','丸い小石だけを橋の下に隠す。')],
 [t('星灯鲸','Lantern Whale','星灯クジラ'),t('星潮','Star tide','星の波'),t('显性数对或三数组','Naked pair or triple','裸のペア・トリプル'),t('会把夜空当海，游到月亮身边。','Swims across the night sky to visit the moon.','夜空を海に見立て、月まで泳いでいく。')],
 [t('曙光凰','Dawn Phoenix','暁の鳳凰'),t('极光','Aurora','極光'),t('可验证的候选排除','Verified elimination','検証済みの候補除外'),t('天亮前，它会悄悄点燃云层的边缘。','Lights the edges of the clouds before dawn.','夜明け前、雲の縁をそっと照らす。')]
]
export const talent=p=>friends[p.id][1]+' · '+friends[p.id][2]
export const shared=t('破甲和终结时必定合击。Lv.3 追加推理排除，Lv.6 追加任意行、列、宫完成。','Always joins armor breaks and final strikes. Lv.3 adds proven eliminations. Lv.6 adds any completed row, column or box.','装甲破壊ととどめで連携。Lv.3で候補除外、Lv.6で行・列・ブロック完成時にも連携。')
export const bondLabel=t('同行','Together','同行')
