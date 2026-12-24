import { create } from "zustand";
import { gifts } from "../data/gifts";
import { getCase, randomReward } from "../data/cases";

function randomGiftByRarity(rarity){

    const pool = gifts.filter(g=>g.rarity.toLowerCase()===rarity);

    if(pool.length===0) return null;

    return pool[Math.floor(Math.random()*pool.length)];

}

export const useGame = create((set,get)=>({

    balance:500,

    xp:0,

    level:1,

    inventory:[],

    opened:0,

    starsEarned:0,

    inventoryValue:0,

    lastDaily:0,

    reward:null,

    openCase(id){

        const box=getCase(id);

        if(!box) return false;

        if(box.price>get().balance)
            return false;

        if(box.price>0){

            set(state=>({

                balance:state.balance-box.price

            }));

        }

        const reward=randomReward(box);

        if(reward.type==="stars"){

            set(state=>({

                balance:state.balance+reward.amount,

                starsEarned:state.starsEarned+reward.amount,

                opened:state.opened+1,

                reward:{
                    type:"stars",
                    amount:reward.amount
                }

            }));

            return true;

        }

        const gift=randomGiftByRarity(reward.type);

        if(!gift) return false;

        set(state=>({

            inventory:[
                ...state.inventory,
                gift
            ],

            inventoryValue:
                state.inventoryValue+gift.sellPrice,

            opened:state.opened+1,

            reward:{
                type:"gift",
                gift
            }

        }));

        return true;

    },

    sellGift(id){

        const gift=get().inventory.find(x=>x.id===id);

        if(!gift) return;

        set(state=>({

            balance:state.balance+gift.sellPrice,

            inventory:
                state.inventory.filter(x=>x.id!==id),

            inventoryValue:
                state.inventoryValue-gift.sellPrice

        }));

    },

    clearReward(){

        set({

            reward:null

        });

    }

}));