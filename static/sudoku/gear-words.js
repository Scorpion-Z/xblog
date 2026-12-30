import {words as t} from './global.js'
export const wardrobeName=t('角色换装','Wardrobe','着せ替え')
export const albumTitle=t('收藏图鉴','Collection','装備図鑑')
export const parts=[t('头盔','Helm','兜'),t('铠甲','Armor','鎧'),t('披风','Cape','マント'),t('武器','Weapon','武器'),t('盾牌','Shield','盾')]
export const suits=[t('初行骑士','Squire','旅立ちの騎士'),t('逐风游侠','Windrider','風の旅人'),t('森语守卫','Oakguard','森の番人'),t('雾凇哨兵','Frostguard','霧氷の衛士'),t('暮焰战将','Emberlord','夕炎の将'),t('星穹王者','Star King','星空の王')]
export const items=[
 ['红缨盔|铁甲|远征披风|短剑|十字盾','Plume helm|Iron armor|Quest cape|Shortsword|Cross shield','赤い羽兜|鉄の鎧|旅のマント|短剣|十字の盾'],
 ['翼盔|晨曦甲|麦浪披风|风切刃|日轮盾','Wing helm|Dawn armor|Harvest cape|Gale saber|Sun disc','翼の兜|暁の鎧|麦のマント|風切りの剣|日輪の盾'],
 ['鹿角盔|藤纹甲|青叶披风|荆棘斧|古木盾','Antler helm|Vine armor|Leaf cape|Briar axe|Oak shield','鹿角の兜|蔦の鎧|若葉のマント|茨の斧|古木の盾'],
 ['冰晶盔|凝霜甲|飞雪披风|冰棱枪|雪晶盾','Ice crown|Frost armor|Snow cape|Ice lance|Crystal shield','氷の冠|霜の鎧|雪のマント|氷柱の槍|結晶の盾'],
 ['龙角盔|熔岩甲|落霞披风|赤焰巨剑|熔火盾','Drake helm|Lava armor|Sunset cape|Flame blade|Magma shield','竜角の兜|溶岩の鎧|夕焼けのマント|炎の大剣|烈火の盾'],
 ['星冠|夜空甲|银河披风|星辉杖|弦月盾','Star crown|Night armor|Astral cape|Star staff|Moon shield','星の冠|夜空の鎧|銀河のマント|星の杖|月の盾']
].map(words=>t(...words).split('|'))
