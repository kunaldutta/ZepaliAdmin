import React, {useEffect, useState} from 'react';
import {
View,
Text,
TextInput,
FlatList,
Image,
ScrollView,
StyleSheet,
ActivityIndicator,
TouchableOpacity
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {getHomeData} from '../../services/productService';
import { BASE_URL } from '../../network/apiClient';
import { colors } from '../../styles/globalStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';


/* IMAGE WITH LOADER */

const ImageWithLoader = ({uri, style, resizeMode}) => {

const [loading,setLoading] = useState(true);

return(

<View style={{justifyContent:'center',alignItems:'center'}}>
{console.log('IMAGE ===', uri)}
{loading && (
<ActivityIndicator
size="small"
color="#000"
style={{position:'absolute'}}
/>
)}
<Image
source={{uri:BASE_URL+uri}}
style={style}
resizeMode={resizeMode}
onLoadEnd={()=>setLoading(false)}
/>


</View>

);

};



export default function HomeScreen({navigation}){

const [offers,setOffers] = useState([]);
const [categories,setCategories] = useState([]);
const [products,setProducts] = useState([]);
const [search,setSearch] = useState('');
const [refreshing,setRefreshing] = useState(false);
const [lang,setLang] = useState("en");
const [userDetailData, setUserDetailData] = useState(null);

useEffect(()=>{
 loadHome();
},[lang]);



/* LOAD API */

const loadHome = async () => {

 try{
  const userData = await AsyncStorage.getItem('USER_DATA');
  const user = JSON.parse(userData);
  const userAccessData = await AsyncStorage.getItem('USER_ACCESS_DATA');
  const userDetailData = JSON.parse(userAccessData);
  console.log('User Data:', userDetailData); // ✅ DEBUG LOG
  setUserDetailData(userDetailData);
 console.log("Loading home data for lang:", lang);

 setRefreshing(true);

 const json = await getHomeData(lang, user?.id);

 console.log("Home API response:", json);

 setOffers(json?.offers || []);
 setCategories(json?.categories || []);
 setProducts(json?.products || []);

 }catch(error){

 console.log("API ERROR:",error);

 }

 setRefreshing(false);

};



/* GET CATEGORY NAME */

const getCategoryName = (id) => {

  const cat = categories.find(c => c.id == id);

  return cat ? cat.category_name : '';

};



/* OFFERS */

const renderOffer = ({item}) => (

<View style={styles.offerContainer}>

    <ImageWithLoader
    uri={item.image}
    style={styles.offerImg}
    resizeMode="contain"
    />

    <View style={styles.offerTextContainer}>

    <Text style={styles.offerTitle}>
    {item.title}
    </Text>

    <Text style={styles.offerDiscount}>
    {item.offer_percentage}% OFF on ₹{item.offer_on_amount}
    </Text>

    <Text style={styles.offerCategory}>
    For: {getCategoryName(item.apply_for_category)}
    </Text>

    </View>

</View>

);



/* CATEGORIES */

const renderCategory = ({item}) => {
  
   const isApproved = userDetailData.some(
      (userItem) =>
        ((userItem?.admin_access === 'owner') ||Number(userItem.category_id) === Number(item.id)) &&
        userItem.status === 'approved' &&
        (userItem.admin_access !== 'pending' || userItem.admin_access !== 'rejected')
        && userItem.admin_access !== 'External User'
    );
  
  
  return(
 // ✅ DEBUG LOG

    <View style={[
    styles.categoryBox,
    !isApproved && { opacity: 0.4 } // 👈 fade effect
    ]}>

      <View style={styles.categoryImageContainer}>

      <ImageWithLoader
      uri={item.image}
      style={styles.categoryImg}
      resizeMode="contain"
      />

      </View>

      <Text style={styles.categoryText}>
      {item.category_name}
      </Text>

    </View>

)};



/* PRODUCTS */

const renderProduct = ({item}) => {
  console.log('User Detail Data in renderProduct: item', item.category_id); 
   console.log('User Detail Data in renderProduct: Data', userDetailData); 
   const isApproved = userDetailData.some(
      (userItem) =>
        ((Number(userItem.category_id) === Number(item.category_id) &&
        userItem.status === 'approved' &&
        userItem.admin_access !== 'pending')) ||
        userItem.admin_access === 'owner'
    );
  console.log('User Detail Data in renderProduct: Data', isApproved);
  return(

  <TouchableOpacity
    disabled={!isApproved}
    style={[styles.productBox, !isApproved && { opacity: 0.4 }]}
    onPress={()=>{
      navigation.navigate("ProductDetailScreen",{
        productId:item.id,
        colorCode: item.color_code
    })
    }
    }
  >

<ImageWithLoader
uri={item.image}
style={styles.offerImg}
resizeMode="contain"
/>

<Text style={styles.productName}>
{item.product_name}
</Text>

</TouchableOpacity>

)};



return(

<SafeAreaView style={styles.safeArea}>

<View style={styles.header}>

<Text style={styles.headerTitle}>Home</Text>

<TouchableOpacity onPress={loadHome}>
<Ionicons name="refresh" size={24} color="#000" />
</TouchableOpacity>

</View>



{/* LANGUAGE SWITCH */}

<View style={styles.langContainer}>

<TouchableOpacity
style={[styles.langBtn, lang==="en" && styles.activeLang]}
onPress={()=>setLang("en")}
>
<Text>EN</Text>
</TouchableOpacity>

<TouchableOpacity
style={[styles.langBtn, lang==="hi" && styles.activeLang]}
onPress={()=>setLang("hi")}
>
<Text>HI</Text>
</TouchableOpacity>

<TouchableOpacity
style={[styles.langBtn, lang==="ne" && styles.activeLang]}
onPress={()=>setLang("ne")}
>
<Text>NE</Text>
</TouchableOpacity>

</View>



<ScrollView>

{refreshing && (
<ActivityIndicator size="large" color="#000" style={{marginTop:10}} />
)}



{/* SEARCH */}

<View style={styles.searchContainer}>

<Ionicons
name="search"
size={22}
color="#777"
style={styles.searchIcon}
/>

<TextInput
placeholder="Search product..."
placeholderTextColor={colors.placeholderTextColor}
style={styles.searchInput}
value={search}
onChangeText={setSearch}
/>

</View>



{/* OFFERS */}

<Text style={styles.title}>Offers</Text>

<FlatList
data={offers}
horizontal
renderItem={renderOffer}
keyExtractor={(item)=>item.id.toString()}
showsHorizontalScrollIndicator={false}
/>



{/* CATEGORIES */}

<Text style={styles.title}>Categories</Text>

<FlatList
data={categories}
renderItem={renderCategory}
keyExtractor={(item)=>item.id.toString()}
numColumns={3}
scrollEnabled={false}
columnWrapperStyle={{justifyContent:'space-between', paddingHorizontal:10}}
/>



{/* PRODUCTS */}

<Text style={styles.title}>Products</Text>

<FlatList
data={products}
renderItem={renderProduct}
keyExtractor={(item)=>item.id.toString()}
numColumns={2}
scrollEnabled={false}
columnWrapperStyle={{justifyContent:'space-between', paddingHorizontal:10}}
/>

</ScrollView>

</SafeAreaView>

);

}



/* STYLES */

const styles = StyleSheet.create({

safeArea:{
flex:1,
backgroundColor:"#fff"
},

header:{
flexDirection:'row',
justifyContent:'space-between',
alignItems:'center',
padding:15,
borderBottomWidth:1,
borderColor:'#eee'
},

headerTitle:{
fontSize:20,
fontWeight:'bold'
},

langContainer:{
flexDirection:'row',
justifyContent:'center',
marginTop:10
},

langBtn:{
marginHorizontal:10,
paddingHorizontal:15,
paddingVertical:6,
backgroundColor:"#eee",
borderRadius:6
},

activeLang:{
backgroundColor:"#ddd"
},

searchContainer:{
flexDirection:'row',
alignItems:'center',
backgroundColor:'#f1f1f1',
margin:10,
borderRadius:10,
paddingHorizontal:10
},

searchIcon:{
marginRight:5
},

searchInput:{
flex:1,
padding:10
},

title:{
fontSize:20,
fontWeight:'bold',
marginLeft:10,
marginTop:15
},

offerContainer:{
margin:10
},

offerImg:{
width:200,
height:120,
borderRadius:10
},

offerTextContainer:{
position:"absolute",
bottom:10,
left:10,
backgroundColor:"rgba(0,0,0,0.5)",
padding:6,
borderRadius:6
},

offerTitle:{
color:"#fff",
fontSize:16,
fontWeight:"bold"
},

offerDiscount:{
color:"#fff",
fontSize:13
},

offerCategory:{
color:"#fff",
fontSize:12
},

categoryBox:{
alignItems:"center",
margin:10
},

categoryImageContainer:{
width:110,
height:90,
backgroundColor:"#ddd",
borderRadius:10,
justifyContent:"center",
alignItems:"center"
},

categoryImg:{
width:90,
height:70
},

categoryText:{
fontSize:14,
marginTop:5
},

productBox:{
margin:10,
borderWidth:1,
borderColor:"#ddd",
padding:10,
borderRadius:10,
width:'46%',
backgroundColor:"#fff"
},

productImg:{
width:'100%',
height:150,
borderRadius:10
},

productName:{
fontSize:15,
marginTop:6,
fontWeight:"500"
}

});