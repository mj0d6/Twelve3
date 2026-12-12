import {describe,it,expect} from 'vitest';
import {afterDiscount,collectionRate,readiness,topPersona,weightedScore,freshCase,derive,debtAge} from '@/lib/cpf-store';
describe('CPF case rules',()=>{
 it('calculates amount after the entered discount',()=>{expect(afterDiscount(82450,25)).toBe(61837.5);expect(afterDiscount(100000,20)).toBe(80000);expect(afterDiscount(100,100)).toBe(0);expect(afterDiscount(100,120)).toBe(0);});
 it('calculates collection percentage against the debt',()=>{expect(collectionRate(82450,61837.5)).toBe(75);expect(collectionRate(100000,50000)).toBe(50);expect(collectionRate(0,100)).toBe(0);});
 it('calculates readiness from checked criteria',()=>{expect(readiness([true,false,true,false])).toBe(50);expect(readiness([true,true,true])).toBe(100);expect(readiness([])).toBe(0);});
 it('suggests the highest matching persona',()=>{expect(topPersona([88,72,61,24,84,21,30,18])).toBe(0);expect(topPersona([10,99,15])).toBe(1);});
 it('permits manual overrides of computed values, including zero',()=>{const c=freshCase();c.values.settlementOverride='70000';c.values.collectionRateOverride='0';c.values.readinessOverride='60';c.values.personaOverride='3';c.values.scoreOverride='42';c.values.dimensionsOverride='0';expect(derive(c)).toEqual({settlement:70000,rate:0,ready:60,persona:3,score:42,dimensions:0});});
 it('uses computations when overrides are cleared',()=>{const c=freshCase();c.values.readinessOverride='';c.values.scoreOverride='';c.values.dimensionsOverride='';expect(derive(c).ready).toBe(85.7);expect(derive(c).persona).toBe(0);expect(derive(c).score).toBe(weightedScore(c.scores,c.weights));});
 it('calculates a weighted score and handles zero weights',()=>{expect(weightedScore([80,100],[75,25])).toBe(85);expect(weightedScore([80,100],[0,0])).toBe(0);});
 it('calculates debt age from the selected start date',()=>{expect(debtAge('2024-05-01',new Date('2025-11-01'))).toBe('1–2 سنة');expect(debtAge('2030-01-01',new Date('2026-01-01'))).toBe('أقل من سنة');expect(debtAge('',new Date())).toBe('غير محدد');});
});