// Reproduce the atlas from the root of the experiment directory.
// g++ -O3 -std=c++17 -fopenmp analysis/ocean.cpp -o /tmp/ocean
// OMP_NUM_THREADS=6 /tmp/ocean
#include <array>
#include <algorithm>
#include <cassert>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <vector>
using U=uint32_t;
using B=uint8_t;
constexpr int N=48,G=48,T=128,H=512,K=100,COLS=125,ROWS=80;
struct Rng{
 U a,b,c,d;
 static U hash(U x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
 explicit Rng(U seed){a=hash(seed+0x9e3779b9);b=hash(seed+0x3c6ef372);c=hash(seed+0xdaa66d2b);d=hash(seed+0x78dde6e4);}
 static U rot(U a,int k){return(a<<k)|(a>>(32-k));}
 U next(){U r=rot(b*5,7)*9,t=b<<9;c^=a;d^=b;b^=c;a^=d;c^=t;d=rot(d,11);return r;}
 U bounded(U n){return (uint64_t(next())*n)>>32;}
};
struct Ocean{
 Rng r;U threshold,prev,now;
 Ocean(U seed,int col):r(seed),threshold((uint64_t(4+8*col)<<32)/1000),prev(r.next()>>31),now(r.next()>>31){}
 U next(){U x=prev^(r.next()>=threshold);prev=now;now=x;return x;}
};
struct Chunk{B last,right;};
Chunk fast[16][2][256];
U weight[ROWS][2][T+1];
void setup(){
 for(int f=0;f<16;f++)for(int s=0;s<2;s++)for(int z=0;z<256;z++){
   int m=s,w=0;
   for(int j=0;j<8;j++){int x=(z>>j)&1;w+=(m==x);m=(f>>(2*m+x))&1;}
   fast[f][s][z]={B(m),B(w)};
 }
 for(int j=0;j<ROWS;j++)for(int on=0;on<2;on++)for(int i=0;i<=T;i++)
    weight[j][on][i]=std::lround(1024*std::exp2(8*(i/double(T)-on*j*.0035)));
}
using Row=std::array<B,8>;
template<int steps=T> Row simulate(U id,int i,int j,int generations=G,bool neutral=false){
 static_assert(steps%8==0);
 Ocean sea(3*id+1,i),test(3*id+2,i);
 Rng mut(3*id+3);
 B pool[N],next[N];
 for(B &v:pool)v=mut.next()&63;
 for(int g=0;g<generations;g++){
   B chunks[steps/8]={};int ones=0;
   for(int k=0;k<steps;k++){U x=sea.next();ones+=x;chunks[k/8]|=B(x<<(k%8));}
   int copy[16];std::fill_n(copy,16,-1);
   U sum=0,cdf[N];
   for(int a=0;a<N;a++){
     U v=pool[a],f=v&15,out=(v>>4)&3,on=v>>6;
     int hits;
     if(!on||out==0||out==3)hits=out&1?ones:steps-ones;
     else{
       if(copy[f]<0){
         int m=0,w=0;
         for(B z:chunks){Chunk v=fast[f][m][z];w+=v.right;m=v.last;}
         copy[f]=w;
       }
       hits=out==2?copy[f]:steps-copy[f];
     }
     if(neutral) sum+=1;
     else if constexpr(steps==T)sum+=weight[j][on][hits];
     else sum+=std::lround(1024*std::exp2(8*(hits/double(steps)-on*j*.0035)));
     cdf[a]=sum;
   }
   for(int a=0;a<N;a++){
     U z=mut.bounded(sum);
     int lo=0,hi=N-1;
     while(lo<hi){int mid=(lo+hi)/2;if(cdf[mid]<=z)lo=mid+1;else hi=mid;}
     U v=pool[lo];
     if((mut.next()&7)==0)v^=1u<<mut.bounded(7);
     next[a]=B(v);
   }
   std::copy_n(next,N,pool);
 }
 int freq[128]={},onCount=0;for(B v:pool){freq[v]++;onCount+=v>>6;}
 U mode=pool[0];for(B v:pool)if(freq[v]>freq[mode])mode=v;
 U m=0,hits=0,base=0,oracle=0,f=mode&15,on=mode>>6,out=(mode>>4)&3;
 for(int t=-T;t<H;t++){
    U expected=test.prev^(i<62),guess=(out>>m)&1,x=test.next();
    if(t>=0){hits+=guess==x;base+=(out&1)==x;oracle+=expected==x;}
    m=on?((f>>(2*m+x))&1):0;
 }
 return {B(mode),B(onCount),B(hits),B(hits>>8),B(base),B(base>>8),B(oracle),B(oracle>>8)};
}
Row evolve(U id){return simulate(id,id/K%COLS,id/(K*COLS));}
void controls(){
 std::ofstream o("data/controls.bin",std::ios::binary);
 constexpr int n=10000;
 std::vector<Row> results(3*4*n);
 #pragma omp parallel for schedule(dynamic,128)
 for(int j=0;j<n*3;j++){
  int i=12+(j/n)*50;U id=1000000+j;int start=(j/n)*4*n+j%n;
  results[start]=simulate(id,i,40);
  results[start+n]=simulate(id,i,40,G,true);
  results[start+2*n]=simulate(id,i,40,192);
  results[start+3*n]=simulate<512>(id,i,40);
 }
 o.write(reinterpret_cast<const char*>(results.data()),results.size()*8);
 o.close();assert(o);
}
int main(int argc,char **argv){
 setup();std::filesystem::create_directories("data");
 if(argc==2&&std::string(argv[1])=="controls"){controls();return 0;}
 if(argc==2){U id=std::strtoul(argv[1],nullptr,10);if(id>=K*ROWS*COLS)return 2;for(B x:evolve(id))std::printf("%d ",x);puts("");return 0;}
 for(U batch=0;batch<5;batch++){
   constexpr int n=K*ROWS*COLS/5;
   std::vector<Row> runs(n);
   #pragma omp parallel for schedule(dynamic,256)
   for(int a=0;a<n;a++)runs[a]=evolve(batch*n+a);
   std::string name="data/sea"+std::to_string(batch)+".bin";
   std::ofstream o(name,std::ios::binary);
   o.write(reinterpret_cast<const char*>(runs.data()),runs.size()*8);
   o.close();assert(o);printf("Wrote %s (%d populations)\n",name.c_str(),n);fflush(stdout);
 }
}
