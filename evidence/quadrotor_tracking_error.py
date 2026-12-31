"""Re-implementation of Drone.slx in Python: same equations, parameters and PID gains
(P = I = D = 5, N = 100). Prints peak and settled 3D tracking error.
Needs numpy and scipy.  python quadrotor_tracking_error.py
"""
import numpy as np
from scipy.integrate import solve_ivp
Ix=Iy=7.5e-3;Iz=1.3e-2;Ir=6.5e-5;b=3.13e-5;d=7.5e-7;l=.23;m=.65;g=9.81;kx=.01;N=100.
sg=lambda t:(np.cos(.2*t),np.sin(.2*t),10*t,np.sin(t))
def Om(T,a,c,e):
    U1=T/b;U2=a/l*b;U3=c/l*b;U4=e/d; r=lambda v:np.sqrt(max(0,v/4))
    o3=r(U1+U4+2*U2);o1=r(U1+U4-2*U2);o4=r(U1-U4+2*U3);o2=r(U1+U4-2*U3)   # as published in chart_23
    return o1-o2+o3-o4
def f(t,s,P=5.,I=5.,D=5.):
    ph,dp,th,dt_,ps,ds,x,vx,y,vy,z,vz=s[:12]; ii=s[12:18]; fi=s[18:24]
    xd,yd,zd,psd=sg(t)
    def pid(k,r,yy):
        e=r-yy; dd=N*(D*e-fi[k]); return P*e+ii[k]+dd, I*e, dd
    ux=pid(3,xd,x);uy=pid(4,yd,y);uz=pid(5,zd,z)
    T=uz[0]; Ts=T if abs(T)>1e-9 else 1e-9
    pd_=(ux[0]*np.sin(psd)-uy[0]*np.cos(psd))/Ts
    td=((ux[0]*np.cos(psd)+uy[0]*np.sin(psd))/np.cos(pd_))/Ts
    pd_=np.clip(pd_,-np.pi/6,np.pi/6);td=np.clip(td,-np.pi/6,np.pi/6)
    u1=pid(0,pd_,ph);u2=pid(1,td,th);u3=pid(2,psd,ps)
    O=Om(T,u1[0],u2[0],u3[0])*np.pi/180
    ddp=((Iy-Iz)*dt_*ds-Ir*O*dt_+u1[0])/Ix
    ddt=((Iz-Ix)*dp*ds-Ir*O*dp+u2[0])/Iy
    dds=((Ix-Iy)*dp*dt_+u3[0])/Iz
    ax=(T*(np.cos(ph)*np.sin(th)*np.cos(ps)+np.sin(ph)*np.sin(ps))-kx*vx)/m
    ay=T*(np.cos(ph)*np.sin(th)*np.sin(ps)-np.sin(ph)*np.cos(ps))/m
    az=T*np.cos(ph)*np.cos(th)/m-g
    u=[u1,u2,u3,ux,uy,uz]
    return [dp,ddp,dt_,ddt,ds,dds,vx,ax,vy,ay,vz,az]+[q[1] for q in u]+[q[2] for q in u]
s0=np.zeros(24);s0[6]=1.
t=np.linspace(0,50,5001)
r=solve_ivp(f,(0,50),s0,method='LSODA',t_eval=t,max_step=.01,rtol=1e-7,atol=1e-9)
print(r.message,r.y.shape)
xd,yd,zd,_=sg(t); ex,ey,ez=xd-r.y[6],yd-r.y[8],zd-r.y[10]; e=np.sqrt(ex**2+ey**2+ez**2)
print('peak',e.max(),t[e.argmax()]); 
for a in (5,7,10,12,20): print(a,'max after',e[t>=a].max(),'red %',100*(1-e[t>=a].max()/e.max()))
print('rms 10-50',np.sqrt((e[t>=10]**2).mean()),'e(6.8)',e[680], 'last t above 2% of peak',t[e>.02*e.max()].max(),'above 0.05m',t[e>.05].max())
print('axis peak',abs(ex).max(),abs(ey).max(),abs(ez).max())
