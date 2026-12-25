// 붓질 느낌: 여덟 갈래 쿠와하라 거르개 (방향을 따라 늘인 타원)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]),R=atoi(v[3]);size_t N=(size_t)W*H*3;unsigned char*a=malloc(N),*o=malloc(N);if(fread(a,1,N,stdin)!=N)return 1;
 float*E=malloc(sizeof(float)*W*H),*F=malloc(sizeof(float)*W*H),*G=malloc(sizeof(float)*W*H),*T=malloc(sizeof(float)*W*H);
 #define L(x,y) (.3f*a[((y)*W+(x))*3]+.59f*a[((y)*W+(x))*3+1]+.11f*a[((y)*W+(x))*3+2])
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int x0=x?x-1:0,x1=x<W-1?x+1:x,y0=y?y-1:0,y1=y<H-1?y+1:y;float gx=L(x1,y0)+2*L(x1,y)+L(x1,y1)-L(x0,y0)-2*L(x0,y)-L(x0,y1),gy=L(x0,y1)+2*L(x,y1)+L(x1,y1)-L(x0,y0)-2*L(x,y0)-L(x1,y0);E[y*W+x]=gx*gx;F[y*W+x]=gy*gy;G[y*W+x]=gx*gy;}
 float*P[3]={E,F,G};for(int k=0;k<3;k++)for(int it=0;it<3;it++){int r=4;for(int y=0;y<H;y++)for(int x=0;x<W;x++){float s=0;int n=0;for(int i=-r;i<=r;i++){int q=x+i;if(q>=0&&q<W){s+=P[k][y*W+q];n++;}}T[y*W+x]=s/n;}for(int y=0;y<H;y++)for(int x=0;x<W;x++){float s=0;int n=0;for(int i=-r;i<=r;i++){int q=y+i;if(q>=0&&q<H){s+=T[q*W+x];n++;}}P[k][y*W+x]=s/n;}}
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int p=y*W+x;float e=E[p],f=F[p],g=G[p],d=sqrtf((e-f)*(e-f)+4*g*g),l1=(e+f+d)/2,l2=(e+f-d)/2,A=(l1+l2)>1e-3?(l1-l2)/(l1+l2):0,th=.5f*atan2f(2*g,e-f)+1.5708f,ct=cosf(th),st=sinf(th),ma=1+A*1.1f,mi=1/ma;
  float m[8][3]={{0}},s2[8]={0},w[8]={0};int RR=(int)(R*ma)+1;for(int j=-RR;j<=RR;j++)for(int i=-RR;i<=RR;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;float u=(i*ct+j*st)/(R*ma),z=(-i*st+j*ct)/(R*mi),r=u*u+z*z;if(r>1)continue;int k=((int)floorf((atan2f(z,u)+3.14159265f)/.78539816f))&7;float q=expf(-r*2.2f);unsigned char*c3=a+(Y*W+X)*3;float l=0;for(int n=0;n<3;n++){m[k][n]+=q*c3[n];}l=.3f*c3[0]+.59f*c3[1]+.11f*c3[2];s2[k]+=q*l*l;w[k]+=q;if(r<.06f){for(int kk=0;kk<8;kk++)if(kk!=k){for(int n=0;n<3;n++)m[kk][n]+=q*.5f*c3[n];s2[kk]+=q*.5f*l*l;w[kk]+=q*.5f;}}}
  float S[3]={0},WW=0;for(int k=0;k<8;k++)if(w[k]>0){float M[3];for(int n=0;n<3;n++)M[n]=m[k][n]/w[k];float l=.3f*M[0]+.59f*M[1]+.11f*M[2],var=fabsf(s2[k]/w[k]-l*l),q=1/(1+powf(var*.09f,3.4f));for(int n=0;n<3;n++)S[n]+=q*M[n];WW+=q;}
  for(int n=0;n<3;n++){float t=S[n]/WW;o[p*3+n]=t<0?0:t>255?255:t;}}
 fwrite(o,1,N,stdout);return 0;}
