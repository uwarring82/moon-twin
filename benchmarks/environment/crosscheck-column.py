#!/usr/bin/env python3
"""Separate explicit solver used by the lead to cross-check the column (Apollo 15 latitude).

Not the model: no deep-profile correction, arithmetic face conductivity, 1.5 m domain, 500 periods.
Run: python3 -I benchmarks/environment/crosscheck-column.py (about a minute).
"""
import math
def rho(z): return 1800-700*math.exp(-z/0.06)
def K(z,T): return (3.4e-3-(3.4e-3-7.4e-4)*(1800-rho(z))/700)*(1+2.7*(T/350)**3)
def cp(T): return -3.6125+2.7431*T+2.3616e-3*T*T-1.234e-5*T**3+8.9093e-9*T**4
z=[0.0];dz=0.004
while z[-1]<1.5: z.append(z[-1]+dz); dz=min(dz*1.15,0.08)
n=len(z); T=[245.0]*n; P=2.55024e6; dt=P/1440; lat=math.radians(26.13239); es=0.95*5.670374419e-8
w=[0]+[((z[i+1] if i<n-1 else z[i])-z[i-1])/2 for i in range(1,n)]; w[1]+=z[0]+(z[1]-z[0])/2
for period in range(500):
    acc=[0.0]*n; Ts=0
    for s in range(1440):
        mu=max(0.0,math.cos(lat)*math.cos(2*math.pi*s/1440))
        th=math.acos(min(1,mu)); A=min(1,0.12+0.06*(th/(math.pi/4))**3+0.25*(th/(math.pi/2))**8)
        q=1361*(1-A)*mu
        g=[(K(z[i],T[i])+K(z[i+1],T[i+1]))/2/(z[i+1]-z[i]) for i in range(n-1)]
        x=T[0]
        for _ in range(4): x-=(es*x**4+g[0]*(x-T[1])-q)/(4*es*x**3+g[0])
        T[0]=x
        F=[g[i]*(T[i]-T[i+1]) for i in range(n-1)]
        for i in range(1,n):
            T[i]+=dt*(F[i-1]-(F[i] if i<n-1 else -0.018))/(rho(z[i])*cp(T[i])*w[i])
        for i in range(n): acc[i]+=T[i]/1440
    if period in (199,349,499):
        def at(d):
            i=next(i for i in range(n) if z[i]>=d); f=(d-z[i-1])/(z[i]-z[i-1]); return acc[i-1]*(1-f)+acc[i]*f
        print(period+1,'surface',round(acc[0],2),'0.84m',round(at(0.84),2),'1.39m',round(at(1.39),2),flush=True)
