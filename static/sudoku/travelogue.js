import {words as t} from './global.js'

const names=t(
 '风铃滩|旧粮仓|渡鸦岬|地下水渠|萤火池|藤蔓密道|树梢哨所|倒影沼泽|蓝冰洞|雪豹岭|回声井|断裂冰桥|玻璃沙丘|熔岩隧道|灰烬港|赤铜矿场|云鲸湾|雷鸣台|月光阶梯|彗星尖塔',
 'Chime Beach|Old Granary|Raven Point|Hidden Canal|Firefly Pond|Vine Tunnel|Canopy Post|Mirror Marsh|Blue Ice Cave|Leopard Ridge|Echo Well|Broken Bridge|Glass Dunes|Lava Tunnel|Ash Harbor|Copper Mine|Cloudwhale Bay|Thunder Rise|Moon Stairs|Comet Spire',
 '風鈴の浜|古い穀倉|カラスの岬|地下水路|蛍の池|つるの抜け道|樹上の番所|鏡の湿地|青氷洞|雪豹の尾根|こだまの井戸|崩れた氷橋|ガラス砂丘|溶岩洞|灰の港|赤銅鉱山|雲鯨の湾|雷鳴台|月の階段|彗星の尖塔'
).split('|')
const stories=[
 ['潮水退去，贝壳风铃里藏着半张星图。','The tide recedes. Half a star chart hangs inside a shell chime.','潮が引き、貝の風鈴から星図の片割れが現れた。'],
 ['风车重新转动，麦袋上的针脚连成星座。','The mill turns. Stitches on a grain sack form a constellation.','風車が回り、麦袋の縫い目に星座が浮かぶ。'],
 ['渡鸦衔来黄铜指针，针尖指向北方。','A raven brings a brass needle pointing north.','カラスが北を指す真鍮の針を運んできた。'],
 ['闸门开启，石壁上的箭头指向北岸。','The sluice opens, revealing an arrow to the north bank.','水門が開き、北岸を指す矢印が現れた。'],
 ['萤火虫在水面画出一片金叶。','Fireflies trace a golden leaf over the pond.','水面に蛍が金色の葉を描いた。'],
 ['藤蔓松开，一片金叶从树洞落下。','The vines part and a golden leaf drifts down.','つるがほどけ、金色の葉が舞い落ちた。'],
 ['松鼠敲了三下树干，远方的古树回应了。','A squirrel taps three times. A distant tree answers.','リスが幹を三度叩くと、遠い古木が応えた。'],
 ['倒影中有棵古树，树根却通向天空。','An ancient tree in the reflection has roots in the sky.','水面に映る古木の根は空に続いている。'],
 ['冰壁映出一扇门，门上缺少一颗水晶。','An icy reflection reveals a door with an empty crystal socket.','氷壁に映る扉には水晶が一つ足りない。'],
 ['雪豹的足迹消失在一道门形的冰缝前。','Paw prints end at a door-shaped crack in the ice.','雪豹の足跡は扉の形をした氷の裂け目で消えた。'],
 ['井底的歌声震落一枚冰晶。','A song from the well shakes loose an ice crystal.','井戸底の歌声で氷の結晶が落ちてきた。'],
 ['冰桥断面闪着微光，一颗水晶正好能取下。','A loose crystal glints in the broken ice.','氷橋の断面で外れかけの水晶が光った。'],
 ['玻璃砂在夕阳下投出一座灯塔。','The glass sand projects a lighthouse in the sunset.','夕日がガラス砂に灯台の影を映した。'],
 ['隧道尽头，矿车里躺着一盏熄灭的航灯。','An unlit beacon rests inside the last mine cart.','坑道の奥のトロッコに消えた航路灯があった。'],
 ['港口最后的水手递来一瓶火种。','The last sailor hands you a vial of embers.','港に残った船乗りが火種を渡してくれた。'],
 ['铜矿深处，一点不灭的余火仍在跳动。','An undying ember beats deep inside the mine.','鉱山の奥で消えない残り火が揺れている。'],
 ['云鲸跃出云海，背上浮现一道星轨。','A whale breaches the clouds, a star trail on its back.','雲海を跳ねる鯨の背に星の軌跡が現れた。'],
 ['闪电照亮一条无人走过的天路。','Lightning reveals a forgotten path through the sky.','稲妻が忘れられた空の道を照らした。'],
 ['月光凝成银钥匙，钥匙上刻着九个格子。','Moonlight forms a silver key engraved with nine squares.','月光が九つのマスを刻んだ銀の鍵になった。'],
 ['彗星掠过，塔钟吐出一枚银钥匙。','A comet passes and the tower clock drops a silver key.','彗星が通り、時計塔から銀の鍵が落ちた。']
]
export const trailName=id=>names[id]
export const story=id=>t(...stories[id])
export const shrine=j=>t('风向仪|古树心室|冰晶之门|长明灯塔|天穹星盘','Wind Dial|Heartwood|Crystal Gate|Eternal Beacon|Celestial Dial','風の羅針盤|古木の心臓|氷晶の扉|常夜灯台|天球儀').split('|')[j]
export const finale=j=>t(...[
 ['风向仪指向北极星，草原的夜路亮了。','The dial finds the north star. The prairie paths glow.','羅針盤が北極星を指し、草原の夜道が輝く。'],
 ['古树舒展枝叶，林中升起绿色星光。','The tree unfurls its branches, releasing a green star.','古木が枝を広げ、緑の星が昇る。'],
 ['冰门融化，沉睡的蓝星重见天日。','The ice melts. A sleeping blue star awakens.','氷の扉が溶け、眠っていた青い星が目覚めた。'],
 ['灯塔将火种送上天空，点亮一颗红星。','The beacon sends an ember skyward to light a red star.','灯台が火種を空へ送り、赤い星が灯る。'],
 ['星盘归位，云层中出现了回家的航线。','The dial aligns. A route home appears in the clouds.','星盤が揃い、雲の間に帰り道が現れた。']
][j])
